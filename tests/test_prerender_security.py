"""Exercise the real prerender with synthetic fetch responses, never a live API.

Run from repository root: python3 -m unittest discover -s tests -p 'test_prerender_security.py' -v
No third-party Python dependencies; Node >=20 is the existing build prerequisite.
"""
import json
import os
from pathlib import Path
import re
import subprocess
import tempfile
import unittest


FRONTEND = Path(__file__).resolve().parents[1] / "frontend"
TEMPLATE = '<!doctype html><html><head><title>Test</title></head><body><div id="root"></div></body></html>'
HOSTILE = '1.0</script><script>window.__PRERENDER_TEST__=1</script>'


class PrerenderSecurityTests(unittest.TestCase):
    def render(self, version="1.2.3", *, health_status=200, health_body=None,
               version_status=200, malformed_version=False, network_error=False,
               serializer_input=None):
        config = dict(version=version, health_status=health_status,
                      health_body={"status": "ok"} if health_body is None else health_body,
                      version_status=version_status, malformed_version=malformed_version,
                      network_error=network_error, serializer_input=serializer_input)
        # The preload replaces fetch before importing the actual build script. It
        # only supplies responses; it does not duplicate production serialization.
        runner = """
const c = JSON.parse(process.env.PRERENDER_TEST_CASE);
globalThis.fetch = async (url) => {
  if (c.network_error) throw new Error('synthetic offline');
  if (String(url).endsWith('/health')) return new Response(JSON.stringify(c.health_body), {status:c.health_status});
  if (!String(url).endsWith('/version')) throw new Error('unexpected fetch target');
  return new Response(c.malformed_version ? '{invalid' : JSON.stringify({engine_version:c.version}), {status:c.version_status});
};
const m = await import('./scripts/prerender.mjs');
console.log('SERIALIZER:' + m.scriptJson(c.serializer_input));
"""
        with tempfile.TemporaryDirectory() as tmp:
            Path(tmp, "index.html").write_text(TEMPLATE, encoding="utf-8")
            env = os.environ.copy()
            env.update(PRERENDER_BUILD_DIR=tmp, PRERENDER_TEST_CASE=json.dumps(config))
            result = subprocess.run(["node", "--input-type=module", "-e", runner],
                                    cwd=FRONTEND, env=env, capture_output=True, text=True, timeout=30)
            self.assertEqual(result.returncode, 0, result.stderr)
            pages = {str(p.relative_to(tmp)): p.read_text(encoding="utf-8")
                     for p in Path(tmp).rglob("*.html")}
            self.assertEqual(len(pages), 39, "All 20 route variants must be generated")
            states = []
            for name, html in pages.items():
                values = re.findall(r'<script>window\.__QUESEN_STATUS__=(.*?);</script>', html, re.S)
                self.assertEqual(len(values), 1, name)
                states.append(json.loads(values[0]))
                for block in re.findall(r'<script type="application/ld\+json">(.*?)</script>', html, re.S):
                    self.assertNotRegex(block, r'[<>&\u2028\u2029]')
                    json.loads(block)
            self.assertTrue(all(state == states[0] for state in states))
            encoded = result.stdout.split("SERIALIZER:", 1)[1].rstrip("\n")
            return states[0], pages, encoded

    def test_valid_labels_preserved(self):
        for value in ["1.2.3", "v2.0.0-rc.1+build.2", "a" * 32]:
            with self.subTest(value=value):
                state, pages, _ = self.render(value)
                self.assertEqual(state["status"], "operational")
                self.assertEqual(state["version"], value)
                self.assertIn("engine " + value, pages["index.html"])

    def test_meta_csp_does_not_claim_header_only_frame_protection(self):
        template = (FRONTEND / "public/index.html").read_text(encoding="utf-8")
        csp = re.search(r'<meta http-equiv="Content-Security-Policy" content="([^"]+)"', template)
        self.assertIsNotNone(csp)
        self.assertNotIn("frame-ancestors", csp.group(1))
        self.assertIn("object-src 'none'", csp.group(1))

    def test_hostile_and_wrong_type_labels_are_not_serialized(self):
        cases = [HOSTILE, '<img src=x onerror="window.__PRERENDER_TEST__=1">',
                 'a"b', "a'b", "a&b", "1.2.3\n", "1.2.3\u2028", "1.2.3\u2029",
                 "a" * 33, "", " version", {"engine": HOSTILE}, [HOSTILE], 123, True, None]
        for value in cases:
            with self.subTest(value=value):
                state, pages, _ = self.render(value)
                self.assertEqual(state["status"], "degraded")
                self.assertIsNone(state["version"])
                for html in pages.values():
                    self.assertNotIn("__PRERENDER_TEST__", html)
                    self.assertNotIn("<img src=x", html)

    def test_script_serializer_preserves_data_without_html_boundaries(self):
        value = {"text": '</ScRiPt><script><!--&>"\u2028\u2029', "nested": ["<b>", "café"]}
        _, _, encoded = self.render(serializer_input=value)
        self.assertNotRegex(encoded, r'[<>&\u2028\u2029]')
        self.assertEqual(json.loads(encoded), value)

    def test_non_success_version_response_is_degraded(self):
        state, _, _ = self.render(version_status=503)
        self.assertEqual((state["status"], state["version"]), ("degraded", None))

    def test_invalid_json_is_degraded(self):
        state, _, _ = self.render(malformed_version=True)
        self.assertEqual((state["status"], state["version"]), ("degraded", None))

    def test_health_failure_and_network_failure_stay_distinct(self):
        for config, expected in [({"health_status": 503}, "unavailable"),
                                 ({"health_body": {"status": "down"}}, "unavailable"),
                                 ({"network_error": True}, "undetermined")]:
            with self.subTest(config=config):
                state, _, _ = self.render(**config)
                self.assertEqual((state["status"], state["version"]), (expected, None))


if __name__ == "__main__":
    unittest.main()