package com.anilkumawat.mermaid.service;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.stereotype.Service;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;
import java.util.concurrent.TimeUnit;

@Service
public class MermaidGeneratorService {

    private static final Logger logger = LoggerFactory.getLogger(MermaidGeneratorService.class);
    private final ChatClient chatClient;

    public MermaidGeneratorService(ChatClient.Builder chatClientBuilder) {
        this.chatClient = chatClientBuilder.build();
    }

    public byte[] generateMermaidPng(String userPrompt) throws IOException, InterruptedException {
        // 1. Generate Mermaid Code from AI
        String mermaidCode = generateMermaidCode(userPrompt);
        logger.debug("Generated Mermaid Code:\n{}", mermaidCode);

        // 2. Convert Mermaid Code to PNG
        return convertToPng(mermaidCode);
    }

    public String generateMermaidCode(String userPrompt) {
        String systemPrompt = """
                You are a Mermaid Diagram Expert.
                Your task is to convert the user's description into valid Mermaid.js diagram syntax.
                
                Rules:
                1. Output ONLY the Mermaid code. Do not include markdown code blocks (```mermaid or ```).
                2. Do not include any explanations or conversational text.
                3. Ensure the syntax is valid and error-free.
                4. Default to 'graph TD' (Top-Down) if the specific diagram type is ambiguous, unless a sequence diagram or other type is clearly required.
                """;

        return chatClient.prompt()
                .system(systemPrompt)
                .user(userPrompt)
                .call()
                .content()
                .replace("```mermaid", "")
                .replace("```", "")
                .trim();
    }

    public byte[] convertToPng(String mermaidCode) throws IOException, InterruptedException {
        // Create temp files
        Path tempMmd = Files.createTempFile("diagram", ".mmd");
        Path tempPng = Files.createTempFile("output", ".png");
        
        try {
            // Write mermaid code to file
            Files.writeString(tempMmd, mermaidCode);

            // Run mmdc command
            ProcessBuilder processBuilder = new ProcessBuilder();
            // Assuming mmdc is in the PATH. If not, provide full path.
            processBuilder.command("mmdc", "-i", tempMmd.toString(), "-o", tempPng.toString(), "--scale", "2", "--backgroundColor", "white", "-t", "default");
            
            Process process = processBuilder.start();
            boolean finished = process.waitFor(30, TimeUnit.SECONDS);

            if (!finished) {
                process.destroy();
                throw new IOException("Mermaid CLI timed out.");
            }

            if (process.exitValue() != 0) {
                 String errorOutput = new String(process.getErrorStream().readAllBytes());
                 throw new IOException("Mermaid CLI failed with exit code " + process.exitValue() + ": " + errorOutput);
            }

            return Files.readAllBytes(tempPng);

        } finally {
            // Cleanup
            Files.deleteIfExists(tempMmd);
            // We read the PNG into memory, so we can delete the file now
            Files.deleteIfExists(tempPng);
        }
    }
}
