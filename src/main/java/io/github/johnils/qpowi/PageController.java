package io.github.johnils.qpowi;

import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;


@Controller
public class PageController {

    @GetMapping("/")
    public String index() {
        return "index";
    }

    @GetMapping("/question")
    public String question() {
        return "question";
    }

    @GetMapping("/finished")
    public String finished(Authentication authentication) {
        boolean isAdmin = authentication != null &&  authentication.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

        if (isAdmin) {
            return "redirect:/admin";
        }

        return "finished";
    }

    @GetMapping("/admin/login")
    public String adminLogin() {
        return "admin-login";
    }

    @GetMapping("/admin")
    public String admin() {
        return "admin";
    }
}
