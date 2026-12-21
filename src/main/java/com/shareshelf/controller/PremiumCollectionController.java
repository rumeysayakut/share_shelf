
package com.shareshelf.controller;

import com.shareshelf.entity.PremiumCollection;
import com.shareshelf.entity.User;
import com.shareshelf.service.PremiumCollectionService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@Controller
@RequiredArgsConstructor
public class PremiumCollectionController {

    private final PremiumCollectionService premiumCollectionService;

    @GetMapping("/premium-collections")
    public String showCollections(
            @AuthenticationPrincipal User currentUser,
            Model model) {

        model.addAttribute("collections", premiumCollectionService.getActiveCollections());
        model.addAttribute("isAuthenticated", currentUser != null);

        return "premium/collections";
    }

    @GetMapping("/premium-collections/{id}")
    public String showCollectionDetail(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser,
            Model model) {

        PremiumCollection collection = premiumCollectionService.getCollectionById(id);

        model.addAttribute("collection", collection);
        model.addAttribute("purchased",
                premiumCollectionService.hasPurchased(currentUser, collection));
        model.addAttribute("isAuthenticated", currentUser != null);

        return "premium/detail";
    }
}
