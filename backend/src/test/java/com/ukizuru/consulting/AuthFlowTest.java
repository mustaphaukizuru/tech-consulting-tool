package com.ukizuru.consulting;

import com.ukizuru.consulting.models.User;
import com.ukizuru.consulting.repositories.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import java.util.Map;

import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Testcontainers
class AuthFlowTest {

    @Container
    @SuppressWarnings("resource")
    static PostgreSQLContainer<?> db = new PostgreSQLContainer<>("postgres:15-alpine");

    @DynamicPropertySource
    static void props(DynamicPropertyRegistry reg) {
        reg.add("spring.datasource.url", db::getJdbcUrl);
        reg.add("spring.datasource.username", db::getUsername);
        reg.add("spring.datasource.password", db::getPassword);
        reg.add("app.jwt.secret", () -> "test-secret-that-is-definitely-at-least-thirty-two-bytes-long-yes");
    }

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired UserRepository users;

    @Test
    void register_alwaysAssignsClientRole_evenIfRequestSpoofsAdmin() throws Exception {
        // Even with a malicious "role":"ADMIN" body, the server ignores it (record has no such field).
        String body = json.writeValueAsString(Map.of(
                "fullName", "Eve Attacker",
                "email", "eve@example.com",
                "password", "supersecret123",
                "role", "ADMIN"
        ));

        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.role", is("CLIENT")));
    }

    @Test
    void register_thenLogin_succeeds() throws Exception {
        String reg = json.writeValueAsString(Map.of(
                "fullName", "Alice",
                "email", "alice@example.com",
                "password", "supersecret123"
        ));
        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON).content(reg))
                .andExpect(status().isOk());

        String login = json.writeValueAsString(Map.of(
                "email", "alice@example.com",
                "password", "supersecret123"
        ));
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content(login))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accessToken").exists())
                .andExpect(jsonPath("$.refreshToken").exists());
    }

    @Test
    void lists_workWithAndWithoutASearchTerm_andRecordsStayPrivate() throws Exception {
        String staff = registerAndGetBearer("dana@example.com");
        User dana = users.findByEmail("dana@example.com").orElseThrow();
        dana.setRole(User.Role.CONSULTANT);
        users.save(dana);

        String created = mvc.perform(post("/api/clients").header("Authorization", staff)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("companyName", "Northwind Clinics"))))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        long id = json.readTree(created).get("id").asLong();

        for (String path : new String[]{"/api/clients", "/api/clients?q=northwind"}) {
            mvc.perform(get(path).header("Authorization", staff))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.content.length()", is(1)));
        }
        mvc.perform(get("/api/clients?q=nobody").header("Authorization", staff))
                .andExpect(jsonPath("$.content.length()", is(0)));
        for (String path : new String[]{"/api/projects", "/api/projects?q=a", "/api/projects?status=PENDING"}) {
            mvc.perform(get(path).header("Authorization", staff)).andExpect(status().isOk());
        }

        String outsider = registerAndGetBearer("carol@example.com");
        mvc.perform(get("/api/clients/" + id).header("Authorization", staff)).andExpect(status().isOk());
        mvc.perform(get("/api/clients/" + id).header("Authorization", outsider)).andExpect(status().isNotFound());
        mvc.perform(get("/api/clients").header("Authorization", outsider))
                .andExpect(jsonPath("$.content.length()", is(0)));
    }

    private String registerAndGetBearer(String email) throws Exception {
        String body = json.writeValueAsString(Map.of(
                "fullName", "Test Person", "email", email, "password", "supersecret123"));
        String res = mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return "Bearer " + json.readTree(res).get("accessToken").asText();
    }

    @Test
    void login_wrongPassword_returns401WithGenericMessage() throws Exception {
        String reg = json.writeValueAsString(Map.of(
                "fullName", "Bob",
                "email", "bob@example.com",
                "password", "rightpassword1"
        ));
        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON).content(reg))
                .andExpect(status().isOk());

        String login = json.writeValueAsString(Map.of(
                "email", "bob@example.com",
                "password", "wrongpassword1"
        ));
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content(login))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.detail", is("Invalid credentials")));
    }
}
