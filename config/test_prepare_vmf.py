"""Exercise the setup command with a miniature, locally pinned tutorial bundle."""
import hashlib
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest
import zipfile


class PrepareVMFTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        root = Path(tmp.name)
        config = root / "config"
        config.mkdir()
        self.script = config / "prepare-vmf.py"
        shutil.copyfile(Path(__file__).with_name(self.script.name), self.script)
        (config / "common.properties").write_text("vmf.version=0.7.0-SNAPSHOT\nvmf.revision=abcdef01\n")
        self.bundle = root / "input.zip"
        with zipfile.ZipFile(self.bundle, "w") as archive:
            archive.writestr("REVISION", "abcdef01")
            archive.writestr("maven/model.jar", b"generated model")
            archive.writestr("npm/runtime.tgz", b"runtime")
        self.digest = config / "vmf.sha256"
        self.pin()
        self.installed = root / ".vmf/0.7.0-SNAPSHOT"

    def pin(self):
        self.digest.write_text(hashlib.sha256(self.bundle.read_bytes()).hexdigest())

    def prepare(self, *args):
        return subprocess.run([sys.executable, self.script, *args], capture_output=True, text=True)

    def test_warm_setup_preserves_files_in_use_and_repairs_other_files(self):
        first = self.prepare("--bundle", self.bundle)
        self.assertEqual(first.returncode, 0, first.stderr)
        jar = self.installed / "maven/model.jar"
        package = self.installed / "npm/runtime.tgz"
        os.utime(jar, (1000000000, 1000000000))
        stamp = jar.stat().st_mtime_ns
        package.write_bytes(b"damaged")
        (self.installed / "REVISION").unlink()
        with jar.open("rb") as reader:
            again = self.prepare()
            self.assertEqual(again.returncode, 0, again.stderr)
            self.assertEqual(reader.read(), b"generated model")
        self.assertEqual(jar.stat().st_mtime_ns, stamp)
        self.assertEqual(package.read_bytes(), b"runtime")
        self.assertEqual((self.installed / "REVISION").read_text(), "abcdef01")

    def test_wrong_digest_or_revision_installs_nothing(self):
        self.digest.write_text("0" * 64)
        self.assertIn("SHA-256", self.prepare("--bundle", self.bundle).stderr)
        with zipfile.ZipFile(self.bundle, "w") as archive:
            archive.writestr("REVISION", "fedcba98")
        self.pin()
        self.assertIn("pinned commit", self.prepare("--bundle", self.bundle).stderr)
        self.assertFalse(self.installed.exists())


if __name__ == "__main__":
    unittest.main()
