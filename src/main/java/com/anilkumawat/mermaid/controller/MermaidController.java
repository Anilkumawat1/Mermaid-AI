package com.anilkumawat.mermaid.controller;

import com.anilkumawat.mermaid.service.MermaidGeneratorService;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.Base64;
import java.util.Map;

@RestController
@RequestMapping("/api/mermaid")
@CrossOrigin(origins = "*") // Allow localhost frontend
public class MermaidController {

    private final MermaidGeneratorService mermaidService;

    public MermaidController(MermaidGeneratorService mermaidService) {
        this.mermaidService = mermaidService;
    }

    public record MermaidResponse(String mermaidCode, String imageBase64) {}

    @GetMapping("/")
    public String get(){
        return "running";
    }

    @PostMapping(value = "/generate", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<MermaidResponse> generateDiagram(@RequestBody Map<String, String> payload) {
        System.out.println(payload);
        String prompt = payload.get("prompt");
        if (prompt == null || prompt.trim().isEmpty()) {
            return ResponseEntity.badRequest().build();
        }

        try {
            // 1. Get Code
            String mermaidCode = mermaidService.generateMermaidCode(prompt);
            
            // 2. Generate Image
            byte[] imageBytes = mermaidService.convertToPng(mermaidCode);
            String base64Image = Base64.getEncoder().encodeToString(imageBytes);

            return ResponseEntity.ok(new MermaidResponse(mermaidCode, base64Image));
        } catch (IOException | InterruptedException e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().build();
        }
    }

    @PostMapping(value = "/convert", produces = MediaType.IMAGE_PNG_VALUE)
    public ResponseEntity<byte[]> convertDiagram(@RequestBody Map<String, String> payload) {
        String mermaidCode = payload.get("mermaidCode");
        if (mermaidCode == null || mermaidCode.trim().isEmpty()) {
            return ResponseEntity.badRequest().build();
        }

        try {
            byte[] imageBytes = mermaidService.convertToPng(mermaidCode);
            return ResponseEntity.ok(imageBytes);
        } catch (IOException | InterruptedException e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().build();
        }
    }
}
