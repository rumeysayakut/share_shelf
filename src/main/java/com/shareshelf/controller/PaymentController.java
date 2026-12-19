
package com.shareshelf.controller;

import com.shareshelf.entity.User;
import com.shareshelf.service.IyzicoService;
import com.shareshelf.service.PremiumCollectionService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;

@Controller
@RequiredArgsConstructor
public class PaymentController {

    private final IyzicoService iyzicoService;
    private final PremiumCollectionService premiumCollectionService;

    @PostMapping("/premium-collections/{id}/purchase")
    public String purchase(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {

        String paymentUrl = iyzicoService.initializePayment(
                currentUser,
                premiumCollectionService.getCollectionById(id)
        );

        return "redirect:" + paymentUrl;
    }
}
