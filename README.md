# Flow to Mermaid - AI-Powered Diagram Generator

Transform your ideas into professional Mermaid diagrams instantly using Google Gemini AI. This application provides both a web interface and Google Docs integration for seamless diagram creation and editing.

![Flow to Mermaid](https://img.shields.io/badge/AI-Powered-blue) ![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.4.1-green) ![React](https://img.shields.io/badge/React-19.2.0-blue)

## Features

- 🤖 **AI-Powered Generation**: Describe your flow in natural language, and let Google Gemini generate the Mermaid code
- ✏️ **Live Code Editor**: Edit the generated Mermaid code and see instant updates
- 🖼️ **Image Export**: Download diagrams as PNG images with high quality
- 🔍 **Fullscreen Preview**: View diagrams in fullscreen mode for detailed inspection
- 📄 **Google Docs Integration**: Generate and insert diagrams directly into Google Docs
- 🎨 **Modern UI**: Beautiful, responsive interface built with React and TailwindCSS

## Architecture

### Backend (Spring Boot)
- **Framework**: Spring Boot 3.4.1
- **AI Integration**: Spring AI with Google Gemini API
- **Diagram Rendering**: Mermaid CLI (`mmdc`)
- **API Endpoints**:
  - `POST /api/mermaid/generate` - Generate diagram from text prompt
  - `POST /api/mermaid/convert` - Convert Mermaid code to PNG

### Frontend (React + Vite)
- **Framework**: React 19.2.0
- **Build Tool**: Vite 7.2.4
- **Styling**: TailwindCSS 3.4.17
- **Icons**: Lucide React

## Prerequisites

### Required Software

1. **Java 17 or higher**
   ```bash
   java -version
   ```

2. **Node.js 18+ and npm**
   ```bash
   node --version
   npm --version
   ```

3. **Mermaid CLI**
   ```bash
   npm install -g @mermaid-js/mermaid-cli
   ```
   Verify installation:
   ```bash
   mmdc --version
   ```

4. **Maven** (or use the included Maven wrapper)
   ```bash
   mvn --version
   ```

### API Keys

- **Google Gemini API Key**: Get your free API key from [Google AI Studio](https://makersuite.google.com/app/apikey)

## Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/flow-to-mermaid.git
cd flow-to-mermaid
```

### 2. Backend Setup

1. **Configure API Key**:
   ```bash
   cd mermaid
   cp src/main/resources/application.yaml.example src/main/resources/application.yaml
   ```

2. **Edit `application.yaml`** and add your Google Gemini API key:
   ```yaml
   spring:
     ai:
       google:
         genai:
           api-key: YOUR_GOOGLE_GEMINI_API_KEY_HERE
   ```

3. **Build and Run**:
   ```bash
   # Using Maven wrapper (recommended)
   ./mvnw clean install
   ./mvnw spring-boot:run

   # Or using Maven directly
   mvn clean install
   mvn spring-boot:run
   ```

   The backend will start on `http://localhost:8081`

### 3. Frontend Setup

1. **Navigate to frontend directory**:
   ```bash
   cd frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start development server**:
   ```bash
   npm run dev
   ```

   The frontend will start on `http://localhost:5173`

4. **Open in browser**: Navigate to `http://localhost:5173`

## Usage

### Web Application

1. **Generate a Diagram**:
   - Enter a description of your flow in the "Description" tab
   - Click "Generate Diagram"
   - View the generated diagram in the preview panel

2. **Edit Mermaid Code**:
   - Switch to the "Editor" tab
   - Modify the Mermaid code
   - Click "Update Diagram" to see changes

3. **Export**:
   - Click "Expand" to view in fullscreen
   - Click "Download PNG" to save the diagram

### Google Docs Integration

For detailed instructions on setting up the Google Docs add-on, see [google-docs-integration/README.md](google-docs-integration/README.md).

**Quick Setup**:
1. Expose your backend using ngrok: `ngrok http 8081`
2. Copy the ngrok URL
3. Open Google Docs → Extensions → Apps Script
4. Copy code from `google-docs-integration/Code.gs` and `Sidebar.html`
5. Update the `API_BASE_URL` with your ngrok URL
6. Use the "Mermaid AI" menu in Google Docs

## Project Structure

```
mermaid/
├── src/
│   ├── main/
│   │   ├── java/com/anilkumawat/mermaid/
│   │   │   ├── controller/
│   │   │   │   └── MermaidController.java
│   │   │   ├── service/
│   │   │   │   └── MermaidGeneratorService.java
│   │   │   └── MermaidApplication.java
│   │   └── resources/
│   │       ├── application.yaml.example
│   │       └── application.yaml (gitignored)
│   └── test/
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
├── google-docs-integration/
│   ├── Code.gs
│   ├── Sidebar.html
│   └── README.md
├── pom.xml
└── README.md
```

## API Documentation

### Generate Diagram
**Endpoint**: `POST /api/mermaid/generate`

**Request**:
```json
{
  "prompt": "A user logs in, verifies email, and accesses dashboard"
}
```

**Response**:
```json
{
  "mermaidCode": "graph TD\n  A[User Login] --> B[Email Verification]\n  B --> C[Dashboard Access]",
  "imageBase64": "iVBORw0KGgoAAAANSUhEUgAA..."
}
```

### Convert Mermaid Code
**Endpoint**: `POST /api/mermaid/convert`

**Request**:
```json
{
  "mermaidCode": "graph TD\n  A[Start] --> B[End]"
}
```

**Response**: PNG image (binary)

## Configuration

### Backend Configuration (`application.yaml`)

```yaml
spring:
  ai:
    google:
      genai:
        api-key: YOUR_API_KEY
        chat:
          options:
            model: gemini-2.5-flash  # Or gemini-1.5-flash

server:
  port: 8081  # Change if needed
```

### Frontend Configuration

Update the API URL in `frontend/src/App.jsx` if your backend runs on a different port:
```javascript
const response = await fetch('http://localhost:8081/api/mermaid/generate', {
  // ...
});
```

## Troubleshooting

### Backend Issues

**Problem**: "Command not found: mmdc"
- **Solution**: Install Mermaid CLI globally: `npm install -g @mermaid-js/mermaid-cli`

**Problem**: "API key not configured"
- **Solution**: Ensure `application.yaml` has your valid Google Gemini API key

**Problem**: "RESOURCE_EXHAUSTED" error
- **Solution**: You've hit the API quota limit. Wait or upgrade your API plan

### Frontend Issues

**Problem**: CORS errors
- **Solution**: Ensure backend is running on port 8081 and CORS is configured

**Problem**: "Failed to generate diagram"
- **Solution**: Check that the backend is running and accessible

### Google Docs Integration Issues

**Problem**: "Connection Failed"
- **Solution**: Ensure ngrok is running and the URL in `Code.gs` is updated

## Development

### Building for Production

**Backend**:
```bash
./mvnw clean package
java -jar target/mermaid-0.0.1-SNAPSHOT.jar
```

**Frontend**:
```bash
cd frontend
npm run build
# Serve the dist/ folder with any static server
```

## Dependencies

### Backend
- Spring Boot 3.4.1
- Spring AI 1.1.2
- Google GenAI Integration
- Maven

### Frontend
- React 19.2.0
- Vite 7.2.4
- TailwindCSS 3.4.17
- Lucide React 0.562.0

### External Tools
- Mermaid CLI (`@mermaid-js/mermaid-cli`)
- Google Gemini API

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is open source and available under the [MIT License](LICENSE).

## Acknowledgments

- [Mermaid.js](https://mermaid.js.org/) for the diagram syntax
- [Google Gemini](https://ai.google.dev/) for AI capabilities
- [Spring AI](https://spring.io/projects/spring-ai) for AI integration

## Support

For issues and questions:
- Open an issue on GitHub
- Check existing issues for solutions

---
## Images
<img width="1463" height="798" alt="Screenshot 2026-01-18 at 8 32 58 PM" src="https://github.com/user-attachments/assets/8089d6bf-6e50-47f7-a1dd-cf7fd8a338ce" />
<img width="1467" height="799" alt="Screenshot 2026-01-18 at 8 34 22 PM" src="https://github.com/user-attachments/assets/973a8b4f-a6c2-4985-a575-c867ea1f12ff" />
<img width="1470" height="874" alt="Screenshot 2026-01-18 at 8 34 44 PM" src="https://github.com/user-attachments/assets/f0b3e871-6167-4de3-81ad-c7ba1ee672f3" />
<img width="1470" height="877" alt="Screenshot 2026-01-18 at 8 38 06 PM" src="https://github.com/user-attachments/assets/63933a1d-f818-408b-b784-2b2be1d5b791" />

