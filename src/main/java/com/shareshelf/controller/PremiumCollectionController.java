
package com.shareshelf.controller;

import com.shareshelf.service.PremiumCollectionService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@Controller
@RequiredArgsConstructor
public class PremiumCollectionController {

    private final PremiumCollectionService premiumCollectionService;

    @GetMapping("/premium-collections")
    public String showCollections(Model model) {
        model.addAttribute("collections", premiumCollectionService.getActiveCollections());
        return "premium/collections";
    }

    @GetMapping("/premium-collections/{id}")
    public String showCollectionDetail(@PathVariable Long id, Model model) {
        model.addAttribute("collection", premiumCollectionService.getCollectionById(id));
        return "premium/detail";
    }
}
