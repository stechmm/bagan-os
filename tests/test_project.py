from __future__ import annotations

import ast
import pathlib
import unittest


ROOT = pathlib.Path(__file__).resolve().parents[1]
MAIN = ROOT / "apps" / "bagan-welcome" / "main.py"


class ProjectTests(unittest.TestCase):
    def test_welcome_app_is_valid_python(self) -> None:
        ast.parse(MAIN.read_text(encoding="utf-8"))

    def test_setup_flow_has_expected_pages(self) -> None:
        tree = ast.parse(MAIN.read_text(encoding="utf-8"))
        pages = next(
            node.value
            for node in tree.body
            if isinstance(node, ast.Assign)
            for target in node.targets
            if isinstance(target, ast.Name) and target.id == "PAGES"
        )
        self.assertIsInstance(pages, ast.Tuple)
        self.assertEqual(len(pages.elts), 8)

    def test_required_distribution_files_exist(self) -> None:
        required = (
            "branding/bagan-os.svg",
            "config/package-lists/desktop.list.chroot",
            "debian/control",
            "debian/install",
        )
        for relative in required:
            with self.subTest(relative=relative):
                self.assertTrue((ROOT / relative).is_file())

    def test_no_legacy_web_kiosk_entrypoint(self) -> None:
        self.assertFalse((ROOT / "index.html").exists())


if __name__ == "__main__":
    unittest.main()

