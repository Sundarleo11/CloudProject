package com.pensioner.detail.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.pensioner.detail.exception.AadharNumberNotFound;
import com.pensioner.detail.exception.AuthorizationException;
import com.pensioner.detail.feignclient.AuthorisingClient;
import com.pensioner.detail.model.PensionerDetail;
import com.pensioner.detail.service.PensionerDetailServiceImpl;

@CrossOrigin
@RestController
@RequestMapping(value = "/api")
public class PensionerDetailController {
	
	@Autowired
	PensionerDetailServiceImpl pensionerDetailServiceImpl;
	
	@Autowired
	private AuthorisingClient authorisingClient;
	
	@GetMapping("/PensionerDetailByAadhaar/{aadharNumber}")
	public PensionerDetail getPensionerDetailByAadhar(
			@RequestHeader(value = "Authorization", required = true) String requestTokenHeader,
			@PathVariable long aadharNumber) throws AuthorizationException, AadharNumberNotFound
	{
		   
		if (authorisingClient.authorizeTheRequest(requestTokenHeader))
		{
			
			return pensionerDetailServiceImpl.getPensionerDetailByAadharCard(requestTokenHeader,aadharNumber);
		}
		
		else
		{
			throw new AuthorizationException("Not allowed AuthorizationException");
		}
		
		
	}
	
	@GetMapping("/getAllPensioner")
	public List<PensionerDetail> getAllPensioner(
			@RequestHeader(value = "Authorization", required = true) String requestTokenHeader) throws AuthorizationException
	{
		if (authorisingClient.authorizeTheRequest(requestTokenHeader))
		{
			return pensionerDetailServiceImpl.getAllPensioner(requestTokenHeader);
		}
		
		else
		{
			throw new AuthorizationException("Not allowed");
		}
		
		
	}
	

}
