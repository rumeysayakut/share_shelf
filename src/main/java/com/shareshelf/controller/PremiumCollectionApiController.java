package com.shareshelf.controller;

import com.shareshelf.entity.PremiumCollection;
import com.shareshelf.entity.User;
import com.shareshelf.service.IyzicoService;
import com.shareshelf.service.PremiumCollectionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/premium-collections")
@RequiredArgsConstructor
public class PremiumCollectionApiController {

    private final PremiumCollectionService premiumCollectionService;
    private final IyzicoService iyzicoService;

    @GetMapping
    public ResponseEntity<List<PremiumCollection>> getCollections() {
        return ResponseEntity.ok(premiumCollectionService.getActiveCollections());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> getCollection(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {
        PremiumCollection collection = premiumCollectionService.getCollectionById(id);
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("id", collection.getId());
        result.put("name", collection.getName());
        result.put("description", collection.getDescription());
        result.put("price", collection.getPrice());
        result.put("imageUrl", collection.getImageUrl());
        result.put("purchased", premiumCollectionService.hasPurchased(currentUser, collection));
        return ResponseEntity.ok(result);
    }

    @PostMapping("/{id}/purchase")
    public ResponseEntity<Map<String, String>> purchase(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {
        PremiumCollection collection = premiumCollectionService.getCollectionById(id);
        if (premiumCollectionService.hasPurchased(currentUser, collection)) {
            return ResponseEntity.ok(Map.of("status", "already_purchased"));
        }
        String paymentUrl = iyzicoService.initializePayment(currentUser, collection);
        return ResponseEntity.ok(Map.of("paymentUrl", paymentUrl));
    }
}
