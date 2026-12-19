package com.shareshelf.controller;

import com.shareshelf.service.IyzicoService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;

@Controller
@RequiredArgsConstructor
public class IyzicoCallbackController {

    private final IyzicoService iyzicoService;

    @PostMapping("/payments/iyzico/callback")
    public String paymentCallback(@RequestParam("token") String token) {
        boolean successful = iyzicoService.completePayment(token);

        return successful
                ? "redirect:/premium-collections/payment-result?status=success"
                : "redirect:/premium-collections/payment-result?status=failed";
    }
}