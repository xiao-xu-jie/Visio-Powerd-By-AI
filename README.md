# Gemini Visio-Gen

**Gemini Visio-Gen** 是一个强大的智能图表生成工具。它利用 Google Gemini 3 Pro (Preview) 模型的多模态能力，将您的文本描述或手绘草图转化为专业的 Microsoft Visio 图表代码 (VBA) 和即时的 Web SVG 预览。

本项目专为需要高度自定义（如自定义 API 端点/代理）的用户设计，**完全不依赖 Google 官方 SDK**，而是通过原生 HTTP POST 请求直接与模型交互。

![App Screenshot](https://via.placeholder.com/800x400?text=Gemini+Visio-Gen+Screenshot)

## ✨ 主要功能特性

*   **🎨 双模态输出 (Dual-Output)**
    *   **Web 预览 (SVG)**: 直接在网页上渲染生成的 SVG 矢量图，无需打开 Visio 即可快速验证图表逻辑和结构。
    *   **Visio 自动化 (VBA)**: 生成可直接在 Microsoft Visio 中运行的 VBA 宏代码，一键自动绘制形状和连线。

*   **👁️ 多模态输入**
    *   支持 **纯文本描述** (Prompt Engineering)。
    *   支持 **图片上传** (Vision Capabilities): 上传手绘草图、白板照片或现有图表截图，AI 能够理解视觉结构并复刻。

*   **🔧 高度可配置 (专为开发者设计)**
    *   **自定义 Base URL**: 允许用户修改 API 请求的基础地址 (默认 `googleapis.com`)，完美支持通过反向代理或中转服务调用 API。
    *   **自定义 Model**: 默认使用 `gemini-3-pro-preview`，支持随时切换到其他兼容模型。
    *   **无 SDK 锁定**: 使用原生 `fetch` 实现，避免了官方 SDK 在某些环境下的兼容性问题或网络限制。

## 🚀 快速开始

### 1. 配置 API
首次打开应用时，请点击右上角的 **设置 (Settings)** 图标：
*   **API Key**: 输入您的 Gemini API 密钥 (必填)。
*   **Base URL**: 如果您在中国大陆或特殊网络环境下，可填入您的代理地址 (例如 `https://your-proxy-domain.com/v1beta`)。
*   **Model**: 默认为 `gemini-3-pro-preview`。

### 2. 生成图表
1.  **描述需求**: 在左侧文本框输入图表描述（例如：“画一个电商系统的微服务架构图，包含网关、订单服务、库存服务和数据库”）。
2.  **上传参考图 (可选)**: 如果有草图，点击上传区域上传图片。
3.  **点击生成**: 系统将请求 Gemini 模型并解析返回的 JSON 数据。

### 3. 导出与使用
*   **查看预览**: 右侧面板将直接显示 SVG 预览图。
*   **复制 VBA**: 左下角会显示生成的 VBA 代码。点击 "Copy Macro"。
*   **在 Visio 中运行**:
    1.  打开 Microsoft Visio。
    2.  按 `Alt + F11` 打开 VBA 编辑器。
    3.  在 "ThisDocument" 或新模块中粘贴代码。
    4.  按 `F5` 运行 `Sub CreateDiagram()`，图表即刻生成。

## 🛠️ 技术栈

*   **前端框架**: React 19
*   **语言**: TypeScript
*   **样式**: Tailwind CSS
*   **图标**: Lucide React
*   **API 通信**: Native Fetch API (POST)

## 💡 常见问题

**Q: 为什么生成的代码有时候在 Visio 里报错？**
A: Gemini 生成的代码通常非常准确，但偶尔可能会引用不存在的形状名称。建议在 "基本流程图" (Basic Flowchart) 模板下运行代码，这通常能解决大部分形状缺失问题。

**Q: 为什么不需要 Google GenAI SDK？**
A: 为了支持用户自定义 `Base URL` (这对很多无法直接访问 Google API 的用户至关重要)，我们选择了直接构造 HTTP POST 请求。这提供了最大的灵活性和控制力。

## 📄 License

MIT License
