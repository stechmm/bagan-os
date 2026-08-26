#!/usr/bin/env python3
"""Bagan Welcome: the first-run assistant for Bagan OS."""

from __future__ import annotations

import sys
from dataclasses import dataclass

from PyQt6.QtCore import Qt
from PyQt6.QtGui import QFont
from PyQt6.QtWidgets import (
    QApplication,
    QButtonGroup,
    QFrame,
    QHBoxLayout,
    QLabel,
    QMainWindow,
    QPushButton,
    QStackedWidget,
    QVBoxLayout,
    QWidget,
)


PAGES = (
    ("ကြိုဆိုပါတယ်", "Welcome", "Bagan OS ကို သင့်စိတ်ကြိုက် ပြင်ဆင်ကြရအောင်။"),
    ("ဘာသာစကား", "Language", "မြန်မာနှင့် English ကြား အချိန်မရွေး ပြောင်းနိုင်ပါတယ်။"),
    ("လက်ကွက်", "Keyboard", "Myanmar Unicode လက်ကွက်ကို အဆင်သင့်အသုံးပြုနိုင်အောင် စီစဉ်ပါ။"),
    ("အင်တာနက်", "Internet", "Updates နဲ့ applications ရယူရန် ချိတ်ဆက်မှုကို စစ်ဆေးပါ။"),
    ("စနစ်အပ်ဒိတ်", "Updates", "နောက်ဆုံး security updates များကို ထည့်သွင်းပါ။"),
    ("Drivers", "Hardware", "Wi-Fi၊ graphics နဲ့ laptop hardware drivers ကို စစ်ဆေးပါ။"),
    ("Applications", "Apps", "နေ့စဉ်သုံး software များကို ရွေးချယ်ပါ။"),
    ("ပြီးပါပြီ", "Ready", "Bagan OS ကို စတင်အသုံးပြုနိုင်ပါပြီ။"),
)


@dataclass(frozen=True)
class Palette:
    ink: str = "#24150f"
    muted: str = "#715e54"
    paper: str = "#fffaf2"
    sand: str = "#ead6b7"
    gold: str = "#c7802c"
    brick: str = "#923f2a"


class WelcomeWindow(QMainWindow):
    def __init__(self) -> None:
        super().__init__()
        self.palette = Palette()
        self.current_page = 0
        self.setWindowTitle("Bagan Welcome")
        self.setMinimumSize(920, 600)
        self.resize(1080, 680)
        self.setCentralWidget(self._build_ui())
        self._apply_style()
        self._show_page(0)

    def _build_ui(self) -> QWidget:
        root = QWidget(objectName="root")
        layout = QHBoxLayout(root)
        layout.setContentsMargins(0, 0, 0, 0)
        layout.setSpacing(0)

        sidebar = QFrame(objectName="sidebar")
        sidebar.setFixedWidth(300)
        side_layout = QVBoxLayout(sidebar)
        side_layout.setContentsMargins(36, 42, 30, 32)

        mark = QLabel("ပုဂံ")
        mark.setObjectName("brandMark")
        name = QLabel("BAGAN OS")
        name.setObjectName("brandName")
        tagline = QLabel("မြန်မာအတွက် ဖန်တီးထားသော\nလွတ်လပ်သည့် ကွန်ပျူတာစနစ်")
        tagline.setObjectName("tagline")
        tagline.setWordWrap(True)
        side_layout.addWidget(mark)
        side_layout.addWidget(name)
        side_layout.addWidget(tagline)
        side_layout.addSpacing(38)

        self.nav_group = QButtonGroup(self)
        self.nav_group.setExclusive(True)
        self.nav_buttons: list[QPushButton] = []
        for index, (my_title, en_title, _) in enumerate(PAGES):
            button = QPushButton(f"{index + 1:02}   {my_title}\n       {en_title}")
            button.setCheckable(True)
            button.setObjectName("navButton")
            button.clicked.connect(lambda checked=False, page=index: self._show_page(page))
            self.nav_group.addButton(button)
            self.nav_buttons.append(button)
            side_layout.addWidget(button)
        side_layout.addStretch()
        version = QLabel("Development Preview · 0.1")
        version.setObjectName("version")
        side_layout.addWidget(version)

        content = QFrame(objectName="content")
        content_layout = QVBoxLayout(content)
        content_layout.setContentsMargins(72, 54, 72, 48)

        header = QLabel("BAGAN FIRST-START")
        header.setObjectName("eyebrow")
        content_layout.addWidget(header)

        self.stack = QStackedWidget()
        for index, page in enumerate(PAGES):
            self.stack.addWidget(self._make_page(index, *page))
        content_layout.addWidget(self.stack, 1)

        controls = QHBoxLayout()
        self.back_button = QPushButton("←  နောက်သို့")
        self.back_button.setObjectName("secondaryButton")
        self.back_button.clicked.connect(self._go_back)
        self.next_button = QPushButton("ရှေ့သို့  →")
        self.next_button.setObjectName("primaryButton")
        self.next_button.clicked.connect(self._go_next)
        controls.addWidget(self.back_button)
        controls.addStretch()
        controls.addWidget(self.next_button)
        content_layout.addLayout(controls)

        layout.addWidget(sidebar)
        layout.addWidget(content, 1)
        return root

    def _make_page(self, index: int, my_title: str, en_title: str, description: str) -> QWidget:
        page = QWidget()
        layout = QVBoxLayout(page)
        layout.setContentsMargins(0, 52, 0, 24)
        number = QLabel(f"{index + 1:02}")
        number.setObjectName("pageNumber")
        title = QLabel(my_title)
        title.setObjectName("pageTitle")
        english = QLabel(en_title)
        english.setObjectName("englishTitle")
        body = QLabel(description)
        body.setObjectName("description")
        body.setWordWrap(True)
        hint = QLabel(self._page_hint(index))
        hint.setObjectName("hintCard")
        hint.setWordWrap(True)
        hint.setAlignment(Qt.AlignmentFlag.AlignTop)
        layout.addWidget(number)
        layout.addSpacing(14)
        layout.addWidget(title)
        layout.addWidget(english)
        layout.addSpacing(26)
        layout.addWidget(body)
        layout.addSpacing(32)
        layout.addWidget(hint)
        layout.addStretch()
        return page

    @staticmethod
    def _page_hint(index: int) -> str:
        hints = (
            "မိနစ်အနည်းငယ်အတွင်း အခြေခံပြင်ဆင်မှုများ ပြီးမြောက်ပါမယ်။",
            "Default: မြန်မာ (my_MM.UTF-8) · English ကိုလည်း ဆက်လက်အသုံးပြုနိုင်ပါမယ်။",
            "Default: Myanmar Unicode · English (US) ကို Super + Space ဖြင့်ပြောင်းနိုင်ပါမယ်။",
            "NetworkManager မှတစ်ဆင့် Wi-Fi သို့မဟုတ် Ethernet ကို စစ်ဆေးပါမယ်။",
            "Ubuntu LTS security repositories မှ ယုံကြည်ရသော updates များကိုသာ အသုံးပြုပါမယ်။",
            "အခမဲ့ drivers ကိုဦးစားပေးပြီး လိုအပ်မှ proprietary driver ကို ရွေးချယ်နိုင်ပါမယ်။",
            "Browser၊ office၊ media နဲ့ development tools များကို နောက်အဆင့်တွင်ရွေးနိုင်ပါမယ်။",
            "ပြင်ဆင်ချက်များကို သိမ်းပြီး Welcome app ကို ပိတ်နိုင်ပါပြီ။",
        )
        return hints[index]

    def _show_page(self, index: int) -> None:
        self.current_page = max(0, min(index, len(PAGES) - 1))
        self.stack.setCurrentIndex(self.current_page)
        self.nav_buttons[self.current_page].setChecked(True)
        self.back_button.setEnabled(self.current_page > 0)
        self.next_button.setText("စတင်အသုံးပြုမယ်  ✓" if self.current_page == len(PAGES) - 1 else "ရှေ့သို့  →")

    def _go_back(self) -> None:
        self._show_page(self.current_page - 1)

    def _go_next(self) -> None:
        if self.current_page == len(PAGES) - 1:
            self.close()
        else:
            self._show_page(self.current_page + 1)

    def _apply_style(self) -> None:
        p = self.palette
        self.setStyleSheet(
            f"""
            QWidget#root {{ background: {p.paper}; color: {p.ink}; }}
            QFrame#sidebar {{ background: {p.ink}; }}
            QLabel#brandMark {{ color: {p.gold}; font-size: 38px; font-weight: 700; }}
            QLabel#brandName {{ color: white; font-size: 20px; font-weight: 800; letter-spacing: 3px; }}
            QLabel#tagline {{ color: {p.sand}; font-size: 14px; line-height: 1.5; }}
            QLabel#version {{ color: #aa9488; font-size: 11px; }}
            QPushButton#navButton {{
                color: #cbb9ad; background: transparent; border: 0; border-left: 3px solid transparent;
                text-align: left; padding: 8px 10px; font-size: 12px;
            }}
            QPushButton#navButton:hover {{ color: white; background: #302019; }}
            QPushButton#navButton:checked {{ color: white; background: #3a261e; border-left-color: {p.gold}; }}
            QFrame#content {{ background: {p.paper}; }}
            QLabel#eyebrow {{ color: {p.brick}; font-size: 11px; font-weight: 800; letter-spacing: 2px; }}
            QLabel#pageNumber {{ color: {p.gold}; font-size: 15px; font-weight: 800; }}
            QLabel#pageTitle {{ color: {p.ink}; font-size: 42px; font-weight: 700; }}
            QLabel#englishTitle {{ color: {p.muted}; font-size: 22px; font-weight: 500; }}
            QLabel#description {{ color: {p.ink}; font-size: 18px; }}
            QLabel#hintCard {{
                color: {p.muted}; background: #f5ead9; border: 1px solid {p.sand};
                border-radius: 14px; padding: 22px; font-size: 14px;
            }}
            QPushButton#primaryButton {{
                color: white; background: {p.brick}; border: 0; border-radius: 10px;
                padding: 13px 24px; font-size: 14px; font-weight: 700;
            }}
            QPushButton#primaryButton:hover {{ background: #a64b33; }}
            QPushButton#secondaryButton {{
                color: {p.ink}; background: transparent; border: 1px solid {p.sand};
                border-radius: 10px; padding: 12px 20px; font-size: 14px;
            }}
            QPushButton#secondaryButton:disabled {{ color: #baa99e; }}
            """
        )


def main() -> int:
    app = QApplication(sys.argv)
    app.setApplicationName("Bagan Welcome")
    app.setFont(QFont("Noto Sans Myanmar", 10))
    window = WelcomeWindow()
    window.show()
    return app.exec()


if __name__ == "__main__":
    raise SystemExit(main())

