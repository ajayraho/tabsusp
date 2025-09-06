<div align="center">

# TabSusp - Smart Tab Suspension

![Chrome](https://img.shields.io/badge/Chrome-Extension-blue.svg)
![Manifest](https://img.shields.io/badge/Manifest-V3-brightgreen.svg)
![Memory](https://img.shields.io/badge/Memory-Optimized-orange.svg)
![License](https://img.shields.io/badge/License-MIT-green.svg)

![alt text](128x128.png)

*A powerful and private Chrome extension for intelligent tab suspension with dual suspension modes and advanced customization options*

</div>

## Table of Contents
- [Demo](#demo)
- [Overview](#overview)
- [Features](#features)
- [Installation](#installation)
- [Usage](#usage)
- [Suspension Modes](#suspension-modes)
- [Configuration](#configuration)
- [Keyboard Shortcuts](#keyboard-shortcuts)
- [Technical Details](#technical-details)
- [Privacy & Permissions](#privacy--permissions)
- [Contributing](#contributing)
- [License](#license)

## Demo

![alt text](demo.jpg)

## Overview
TabSusp is a Chrome extension designed to help users manage browser memory usage by automatically or manually suspending inactive tabs. With two distinct suspension modes and various customization options, it provides a flexible solution for efficient browser resource management.

## Features
- **Dual Suspension Modes**:
  - Suspended Page Mode: Replaces tab content with a lightweight placeholder
  - Network Block Mode: Alternative suspension method
- **Auto-Suspension**: Automatically suspends inactive tabs after a configurable duration
- **Whitelist Support**: Prevent specific domains from being suspended
- **Memory Statistics**: View system memory usage and suspended tab count
- **Keyboard Shortcuts**: Quick commands for common operations
- **Custom Styling**: Modern, user-friendly interface
- **Memory Optimization**: Reduces browser memory footprint

## Installation
1. Download the extension files
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer Mode"
4. Click "Load unpacked" and select the extension directory

## Usage
- Click the extension icon to access options
- Use Alt+Shift+S to suspend all tabs in the current window
- Click the resume button on suspended tabs to restore them
- Configure auto-suspension settings in the options page

## Suspension Modes
### Suspended Page Mode
- Replaces tab content with a lightweight placeholder page
- Shows original tab title and URL
- Displays system memory statistics
- Provides one-click restoration

### Network Block Mode
- Alternative suspension method
- Blocks network requests to reduce resource usage
- Maintains tab state for quick restoration

## Configuration
Access the options page to configure:
- Suspension mode selection
- Auto-suspension settings
- Whitelist domains
- Time duration before auto-suspension
- Visual preferences

## Keyboard Shortcuts
- **Alt+Shift+S**: Suspend all tabs in current window
- Additional shortcuts configurable in Chrome settings

## Technical Details
- Built with Manifest V3
- Uses Chrome Storage API for settings
- Implements system memory monitoring
- Utilizes declarativeNetRequest for network control
- Modern JavaScript with async/await patterns

## Privacy & Permissions
TabSusp requires certain permissions to function effectively while respecting your privacy:

### Required Permissions
- **tabs**: To monitor, suspend, and restore browser tabs
- **storage**: To save your preferences and whitelist
- **idle**: To detect when tabs are inactive
- **contextMenus**: To provide right-click menu options
- **declarativeNetRequest**: For network-level tab suspension
- **scripting**: To manage tab suspension states
- **system.memory**: To monitor system memory usage
- **windows**: To manage tab suspension across windows

### Data Collection & Privacy
- **TabSusp does not collect or transmit any personal data**
- All settings are stored locally in your browser
- Memory statistics are only used locally for display purposes
- Website access is only used for tab suspension functionality
- No analytics or tracking systems are implemented

### Host Permissions
- The extension requires `<all_urls>` permission to:
  - Suspend tabs from any website
  - Apply whitelist rules across all domains
  - Implement network blocking mode effectively

All these permissions are essential for core functionality and are used solely for tab suspension purposes.

## License
This project is licensed under the MIT License.

---
<div align="center">

Created by Ajit

</div>
