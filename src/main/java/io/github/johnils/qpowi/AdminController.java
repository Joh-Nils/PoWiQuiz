package io.github.johnils.qpowi;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/admin/data")
public class AdminController {

    private final UserRepository userRepository;

    public AdminController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @GetMapping("/users")
    public List<UserConstruct> users() {
        return userRepository.findAll().stream().map(UserConstruct::cast).toList();
    }
}

class UserConstruct {

    public String name;
    public int qid;
    public long speed;
    public int correct;

    public static UserConstruct cast(User user) {
        UserConstruct userConstruct = new UserConstruct();

        userConstruct.name = user.getName();
        userConstruct.qid = user.getQID();
        if (userConstruct.qid >= 14) userConstruct.speed = user.getSpeed().toMillis();
        userConstruct.correct = user.correct();

        return userConstruct;
    }
}