package io.github.johnils.qpowi;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Duration;
import java.time.LocalDateTime;

@Entity
@Table(name = "QUIZUSERS")
public class User {

    @Id
    private String name;

    public User() {

    }

    public User(String name) {
        this.name = name;
    }

    private int QID = 0;

    private final LocalDateTime startedAt = LocalDateTime.now(); //Zeitkomponente, falls mehrere den ersten Platz haben
    private Duration speed;

    private final boolean[] correct = new boolean[15];

    public String getName() {
        return this.name;
    }

    public int getQID() {
        return QID;
    }

    public void incrementQID() {
        this.QID++;
    }

    public void setCorrect(int index, boolean correct) {
        this.correct[index] = correct;
    }
    public int correct() {
        int count = 0;
        for (boolean answer: correct) {
            if (answer) count++;
        }
        return count;
    }


    public void finished() {
        assert speed == null : "User already finished";
        speed = Duration.between(startedAt,LocalDateTime.now());
    }

    public Duration getSpeed() {
        assert speed != null: "Speed wasn't captured yet.";
        return speed;
    }
}
