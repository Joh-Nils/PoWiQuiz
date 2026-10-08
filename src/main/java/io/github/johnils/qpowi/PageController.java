package io.github.johnils.qpowi;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

import java.util.Map;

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

    @GetMapping("/admin/login")
    public String adminLogin() {
        return "admin-login";
    }
}
