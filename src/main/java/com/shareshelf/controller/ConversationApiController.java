package com.shareshelf.controller;

import com.shareshelf.entity.Conversation;
import com.shareshelf.entity.Message;
import com.shareshelf.entity.User;
import com.shareshelf.service.ConversationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/conversations")
@RequiredArgsConstructor
public class ConversationApiController {

    private final ConversationService conversationService;

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getConversations(
            @AuthenticationPrincipal User currentUser) {
        List<Map<String, Object>> result = conversationService.getUserConversations(currentUser)
                .stream()
                .map(this::toConversationMap)
                .toList();
        return ResponseEntity.ok(result);
    }

    @GetMapping("/borrowing/{borrowingId}")
    public ResponseEntity<Map<String, Object>> getConversation(
            @PathVariable Long borrowingId,
            @AuthenticationPrincipal User currentUser) {
        Conversation conversation = conversationService.getOrCreateConversation(borrowingId, currentUser);
        Map<String, Object> result = toConversationMap(conversation);
        result.put("messages", toMessageMaps(
                conversationService.getMessages(conversation.getId(), currentUser)
        ));
        return ResponseEntity.ok(result);
    }

    @PostMapping("/{conversationId}/messages")
    public ResponseEntity<Void> sendMessage(
            @PathVariable Long conversationId,
            @RequestBody Map<String, String> request,
            @AuthenticationPrincipal User currentUser) {
        String content = request.get("content");
        conversationService.sendMessage(conversationId, content, currentUser);
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    private Map<String, Object> toConversationMap(Conversation conversation) {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("id", conversation.getId());
        result.put("borrowingId", conversation.getBorrowing().getId());
        result.put("bookTitle", conversation.getBookShare().getBook().getTitle());
        result.put("userOneId", conversation.getUserOne().getId());
        result.put("userOneName", conversation.getUserOne().getFirstName() + " " + conversation.getUserOne().getLastName());
        result.put("userTwoId", conversation.getUserTwo().getId());
        result.put("userTwoName", conversation.getUserTwo().getFirstName() + " " + conversation.getUserTwo().getLastName());
        result.put("updatedAt", conversation.getUpdatedAt());
        return result;
    }

    private List<Map<String, Object>> toMessageMaps(List<Message> messages) {
        return messages.stream().map(message -> {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("id", message.getId());
            item.put("senderId", message.getSender().getId());
            item.put("senderName", message.getSender().getFirstName() + " " + message.getSender().getLastName());
            item.put("content", message.getContent());
            item.put("sentAt", message.getSentAt());
            return item;
        }).toList();
    }
}
