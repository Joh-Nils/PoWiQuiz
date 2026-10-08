package io.github.johnils.qpowi;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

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

    private boolean q1;
    private boolean q2;
    private boolean q3;
    private boolean q4;
    private boolean q5;

    public String getName() {
        return this.name;
    }

    public int getQID() {
        return QID;
    }

    public void incrementQID() {
        this.QID++;
    }

    public boolean isQ1() {
        return q1;
    }

    public void setQ1(boolean q1) {
        this.q1 = q1;
    }

    public boolean isQ2() {
        return q2;
    }

    public void setQ2(boolean q2) {
        this.q2 = q2;
    }

    public boolean isQ3() {
        return q3;
    }

    public void setQ3(boolean q3) {
        this.q3 = q3;
    }

    public boolean isQ4() {
        return q4;
    }

    public void setQ4(boolean q4) {
        this.q4 = q4;
    }

    public boolean isQ5() {
        return q5;
    }

    public void setQ5(boolean q5) {
        this.q5 = q5;
    }
}
