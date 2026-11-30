package io.github.johnils.qpowi;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.net.URI;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@RestController
public class UserRestController {
    private static final Logger LOGGER = LoggerFactory.getLogger(UserRestController.class);

    public static final Map<String, String> sessionToName = new HashMap<>();

    private final UserRepository userRepository;

    private Question[] questions;
    private final Map<Integer, Integer> correct = new ConcurrentHashMap<>();

    public UserRestController(UserRepository userRepository) {
        this.userRepository = userRepository;

        try {
            loadQuestions();
        } catch (IOException e) {
            LOGGER.error("Error, while loading User Questions: ", e);
        }
    }

    private void loadQuestions() throws IOException {
        Properties rawQuestions = new Properties();
        rawQuestions.load(UserRestController.class.getResourceAsStream("/questions.properties"));

        ArrayList<Question> loading = new ArrayList<>();
        for (Object key: rawQuestions.keySet()) {
            if (!(key instanceof String)) continue;

            String[] keys = ((String) key).split("\\.");

            int index = Integer.parseInt(keys[0]) - 1;
            if (index < 0) continue;

            if (index >= loading.size() || loading.get(index) == null) {
                int j = 0;
                while (j <= index - loading.size()) {
                    loading.add(new Question());
                }
            }

            switch (keys[1].toLowerCase()) {
                case "question" -> {
                    loading.get(index).question = rawQuestions.get(key).toString();
                }
                case "detail" -> {
                    loading.get(index).detail = rawQuestions.get(key).toString();
                }
                case "answer" -> {
                    loading.get(index).answers[Integer.parseInt(keys[2]) - 1] = rawQuestions.get(key).toString();
                }
                case "correct" -> {
                    correct.put(index,Integer.parseInt(rawQuestions.get(key).toString()));
                }
            }
        }

        this.questions = loading.toArray(Question[]::new);
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String,String> body, @CookieValue("JSESSIONID") final String jsessionid, Authentication authentication) {
        boolean isAdmin = authentication != null && authentication.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

        if (sessionToName.containsKey(jsessionid) && !isAdmin) return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Du hast bereits teilgenommen.");

        String username = body.get("username");
        if (username == null || username.isBlank() || username.length() > 30) {
            return ResponseEntity.badRequest()
                    .body("Bitte gib einen gültigen Namen an.");
        }

        if (userRepository.findById(username).isPresent()) return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Diese Person hat bereits teilgenommen.");


        User user = new User(username);
        userRepository.save(user);

        sessionToName.put(jsessionid,username);

        return ResponseEntity.ok().build();
    }

    private Optional<User> getUser(String jsessionid) {
        String username = sessionToName.get(jsessionid);

        return userRepository.findById(username);
    }

    @GetMapping("/question/get")
    public ResponseEntity<Question> getQuestion(@CookieValue("JSESSIONID") final String jsessionid) {
        if (!sessionToName.containsKey(jsessionid)) return ResponseEntity.status(403).build();

        Optional<User> userOptional = getUser(jsessionid);
        if (userOptional.isEmpty()) return ResponseEntity.status(403).build();
        User user = userOptional.get();

        int qid = user.getQID();
        if (qid >= questions.length)
            return ResponseEntity.status(400).build();

        return ResponseEntity.ok(questions[qid]);
    }

    @PostMapping("question/answer")
    public ResponseEntity<Question> answerQuestion(@CookieValue("JSESSIONID") final String jsessionid,
                                                   @RequestBody Map<String,String> body) {
        int answer = 0;
        try {
            answer = Integer.parseInt(body.get("answer"));
        }
        catch (NumberFormatException nfe) {
            return ResponseEntity.status(400).build();
        }

        if (!sessionToName.containsKey(jsessionid)) return ResponseEntity.status(403).build();

        Optional<User> userOptional = getUser(jsessionid);
        if (userOptional.isEmpty()) return ResponseEntity.status(403).build();
        User user = userOptional.get();

        int qid = user.getQID();

        if (answer == correct.get(qid)) {
            user.setCorrect(qid,true);
        }

        if (qid == 14) {
            user.finished();
            user.incrementQID();
            userRepository.save(user);

            return ResponseEntity.status(HttpStatus.FOUND).location(URI.create("/finished")).build();
        }

        user.incrementQID();

        userRepository.save(user);


        return ResponseEntity.ok(questions[++qid]);
    }
}
