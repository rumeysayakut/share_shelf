
package com.shareshelf.controller;

import com.shareshelf.entity.PremiumCollection;
import com.shareshelf.entity.User;
import com.shareshelf.service.IyzicoService;
import com.shareshelf.service.PremiumCollectionService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;

@Controller
@RequiredArgsConstructor
public class PaymentController {

    private final IyzicoService iyzicoService;
    private final PremiumCollectionService premiumCollectionService;

    @PostMapping("/premium-collections/{id}/purchase")
    public String purchase(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {

        PremiumCollection collection = premiumCollectionService.getCollectionById(id);

        if (premiumCollectionService.hasPurchased(currentUser, collection)) {
            return "redirect:/premium-collections/" + id;
        }

        String paymentUrl = iyzicoService.initializePayment(
                currentUser,
                collection
        );

        return "redirect:" + paymentUrl;
    }

    @GetMapping("/premium-collections/payment-result")
    public String paymentResult(
            @RequestParam(defaultValue = "failed") String status,
            Model model) {

        model.addAttribute("successful", "success".equals(status));

        return "premium/payment-result";
    }
}
