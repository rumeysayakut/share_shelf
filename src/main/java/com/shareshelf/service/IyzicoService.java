
package com.shareshelf.service;

import com.iyzipay.Options;
import com.iyzipay.model.*;
import com.iyzipay.request.CreateCheckoutFormInitializeRequest;
import com.shareshelf.entity.Payment;
import com.shareshelf.entity.PaymentStatus;
import com.shareshelf.entity.PremiumCollection;
import com.shareshelf.entity.User;
import com.shareshelf.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import com.iyzipay.request.RetrieveCheckoutFormRequest;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class IyzicoService {

    private final PaymentRepository paymentRepository;

    @Value("${iyzico.api-key:}")
    private String apiKey;

    @Value("${iyzico.secret-key:}")
    private String secretKey;

    @Value("${iyzico.base-url:https://sandbox-api.iyzipay.com}")
    private String baseUrl;

    @Value("${iyzico.callback-url:http://localhost:8080/payments/iyzico/callback}")
    private String callbackUrl;

    public String initializePayment(User user, PremiumCollection collection) {

        if (apiKey.isBlank() || secretKey.isBlank()) {
            throw new RuntimeException("iyzico API bilgileri henüz tanımlanmamış.");
        }

        String conversationId = UUID.randomUUID().toString();

        Payment payment = Payment.builder()
                .user(user)
                .collectionName(collection.getName())
                .amount(collection.getPrice())
                .status(PaymentStatus.PENDING)
                .conversationId(conversationId)
                .build();

        paymentRepository.save(payment);

        Options options = new Options();
        options.setApiKey(apiKey);
        options.setSecretKey(secretKey);
        options.setBaseUrl(baseUrl);

        CreateCheckoutFormInitializeRequest request = new CreateCheckoutFormInitializeRequest();

        request.setLocale(Locale.TR.getValue());
        request.setConversationId(conversationId);
        request.setPrice(collection.getPrice());
        request.setPaidPrice(collection.getPrice());
        request.setCurrency(Currency.TRY.name());
        request.setBasketId("COLLECTION-" + collection.getId());
        request.setPaymentGroup(PaymentGroup.PRODUCT.name());
        request.setCallbackUrl(callbackUrl);

        Buyer buyer = new Buyer();
        buyer.setId(String.valueOf(user.getId()));
        buyer.setName(user.getFirstName());
        buyer.setSurname(user.getLastName());
        buyer.setEmail(user.getEmail());
        buyer.setGsmNumber("+905350000000");
        buyer.setIdentityNumber("74300864791");
        buyer.setLastLoginDate(LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")));
        buyer.setRegistrationDate(LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")));
        buyer.setRegistrationAddress("Sandbox test adresi");
        buyer.setIp("85.34.78.112");
        buyer.setCity("Istanbul");
        buyer.setCountry("Turkey");
        buyer.setZipCode("34732");

        request.setBuyer(buyer);

        Address address = new Address();
        address.setContactName(user.getFirstName() + " " + user.getLastName());
        address.setCity("Istanbul");
        address.setCountry("Turkey");
        address.setAddress("Sandbox test adresi");
        address.setZipCode("34732");

        request.setShippingAddress(address);
        request.setBillingAddress(address);

        BasketItem item = new BasketItem();
        item.setId(String.valueOf(collection.getId()));
        item.setName(collection.getName());
        item.setCategory1("Digital Collections");
        item.setItemType(BasketItemType.VIRTUAL.name());
        item.setPrice(collection.getPrice());

        request.setBasketItems(List.of(item));

        CheckoutFormInitialize result = CheckoutFormInitialize.create(request, options);

        if (!Status.SUCCESS.getValue().equals(result.getStatus())) {
            payment.setStatus(PaymentStatus.FAILED);
            paymentRepository.save(payment);
            throw new RuntimeException("iyzico ödeme başlatılamadı: " + result.getErrorMessage());
        }

        payment.setIyzicoToken(result.getToken());
        paymentRepository.save(payment);

        return result.getPaymentPageUrl();
    }
    
    public boolean completePayment(String token) {
        Payment payment = paymentRepository.findByIyzicoToken(token)
                .orElseThrow(() -> new RuntimeException("Ödeme kaydı bulunamadı."));

        if (payment.getStatus() == PaymentStatus.SUCCESS) {
            return true;
        }

        Options options = new Options();
        options.setApiKey(apiKey);
        options.setSecretKey(secretKey);
        options.setBaseUrl(baseUrl);

        RetrieveCheckoutFormRequest request = new RetrieveCheckoutFormRequest();
        request.setLocale(Locale.TR.getValue());
        request.setConversationId(payment.getConversationId());
        request.setToken(token);

        CheckoutForm result = CheckoutForm.retrieve(request, options);

        boolean valid = Status.SUCCESS.getValue().equals(result.getStatus())
                && result.verifySignature(secretKey)
                && "SUCCESS".equals(result.getPaymentStatus())
                && "TRY".equals(result.getCurrency())
                && payment.getAmount().compareTo(result.getPaidPrice()) == 0;

        payment.setStatus(valid ? PaymentStatus.SUCCESS : PaymentStatus.FAILED);
        paymentRepository.save(payment);

        return valid;
    }
}
