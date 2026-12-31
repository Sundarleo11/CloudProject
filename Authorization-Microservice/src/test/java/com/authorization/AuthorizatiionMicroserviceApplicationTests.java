package com.authorization;

import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.authorization.AuthorizationMicroserviceApplication;
import com.authorization.repository.UserDao;

@SpringBootTest
class AuthorizatiionMicroserviceApplicationTests {

	@Autowired
	private PasswordEncoder passwordEncoder;

	@Autowired
	private UserDao userDao;

	@Test
	void main() {
		AuthorizationMicroserviceApplication.main(new String[] {});
	}

	@Test
	void seededPasswordsAreBCryptEncoded() {
		assertTrue(passwordEncoder.matches("sundar", userDao.findByUserName("sundar").getPassword()));
		assertTrue(passwordEncoder.matches("password", userDao.findByUserName("test@user").getPassword()));
	}
}
