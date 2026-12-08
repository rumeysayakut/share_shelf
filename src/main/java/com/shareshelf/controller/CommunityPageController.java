
package com.shareshelf.controller;

import com.shareshelf.entity.User;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;

@Controller
@RequestMapping("/communities")
public class CommunityPageController {

    @GetMapping
    public String listCommunities(
            @AuthenticationPrincipal User currentUser,
            Model model) {

        model.addAttribute("isAuthenticated", currentUser != null);
        return "communities/list";
    }

    @GetMapping("/new")
    public String createCommunityPage(
            @AuthenticationPrincipal User currentUser,
            Model model) {

        model.addAttribute("isAuthenticated", currentUser != null);
        return "communities/create";
    }

    @GetMapping("/{id}")
    public String communityDetailPage(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser,
            Model model) {

        model.addAttribute("communityId", id);
        model.addAttribute("isAuthenticated", currentUser != null);
        return "communities/detail";
    }
}
