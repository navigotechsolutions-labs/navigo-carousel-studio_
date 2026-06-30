# 🚀 NaviGo Carousel Studio — Premium AI-Powered Instagram Carousel Creator

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Open Source Love](https://badges.frapsoft.com/os/v1/open-source.svg?v=103)](https://github.com/ellerbrock/open-source-badges/)

**NaviGo Carousel Studio** is an open-source, premium client-side web application designed to instantly transform articles, text prompts, or scripts into ready-to-post, high-converting Instagram editorial carousels. Powered by the **DeepSeek V3 API** and **Unsplash API**, it automates copywriting, layout structuring, visual styling, and asset matching in seconds.

---

## 🌟 Key Features

*   **Prompt-to-Carousel Automation**: Enter a simple topic, paste a URL, or drop full article text to generate a full-bleed, multi-slide story outline.
*   **DeepSeek V3 Copywriting**: Generates punchy headlines, action-oriented bullet points, social engagement stats, and high-conversion Call-To-Actions (CTAs) tailored to your brand voice.
*   **Dynamic Visuals with Unsplash**: Automatically searches, retrieves, and attributes portrait photos matching your content topic in real-time.
*   **Premium Visual Presets**: Select from carefully curated designer color systems and typography combinations:
    *   *Cream*: Classic editorial look with terracotta and beige accents.
    *   *Blue*: Clean tech look with bright neon blue and dark slate.
    *   *Emerald Noir*: Sleek emerald green highlights on a dark backdrop.
    *   *News*: High-impact bold red for breaking news styles.
    *   *Custom*: Create your own gradient backgrounds, text color scales, and custom brand typography.
*   **Fully Configurable Brand Assets**: Customize your brand logo, name, handle, biography, footer watermark, and social engagement meters.
*   **Flexible Layout Architectures**: Switch individual slides between formats like Cover Hooks, bullet points, tweet embeds, and CTAs.
*   **Offline Fallbacks**: Includes a built-in offline generation engine and curated local image asset library when API keys are not configured.
*   **One-Click Premium Exports**: Direct export to high-resolution, print-ready PDFs and zipped PNG packages optimized for Instagram's 1080x1350 (4:5) aspect ratio.

---

## 🛠️ SEO-Optimized Web Architecture

NaviGo Carousel Studio is built using a modern, performant, and search-engine-friendly structure:
*   **Semantic HTML5 markup** for clean crawler accessibility.
*   **Pre-connected Google Fonts** loading (Montserrat, Inter, Bebas Neue, Oswald, Outfit, Playfair Display) to prevent blocking page renders.
*   **Responsive layout** powered by a glassmorphic dashboard grid that scales seamlessly from desktops to mobile devices.
*   **Client-side local storage** that keeps draft projects and credentials 100% private to your local browser environment.

---

## 🚀 Getting Started

### 1. Launch the App
Since the application runs entirely in the browser, you don't need complex server setups. Simply double-click `index.html` or run a local lightweight server:

```bash
# Using Node.js
npm start

# Or using Python
python -m http.server 8000
```
Open `http://localhost:8000` in your web browser.

### 2. Configure Your API Keys
To unlock the full potential of AI copywriting and image fetching:
1.  Click the **API Keys** button with the gear icon in the top-right header.
2.  Provide your credentials:
    *   **DeepSeek API Key**: Create one on the [DeepSeek Platform Console](https://platform.deepseek.com/).
    *   **Unsplash Access Key**: Register a developer application on the [Unsplash Developer Portal](https://unsplash.com/developers).
3.  Click **Save Keys**. The keys are stored securely inside your browser's local storage and are sent only to the official, secure endpoints.

---

## 📤 Publishing & Custom FTP Deployments

If you wish to host your own version of this studio, the repository includes helper deployment configurations:
1.  Duplicate `ftp-config.template.json` to `ftp-config.json`.
2.  Fill in your FTP credentials:
    ```json
    {
      "host": "YOUR_FTP_HOST",
      "user": "YOUR_FTP_USER",
      "password": "YOUR_FTP_PASSWORD",
      "remoteDir": "/public_html",
      "port": 21,
      "secure": false
    }
    ```
3.  Deploy your updates using the automated script:
    ```bash
    python deploy_now.py
    ```

---

## 📝 License

Distributed under the MIT License. See `LICENSE` for more information.
