import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {
  form: FormGroup;
  passwordVisible = false;
  loading = false;
  errorMessage = '';

  constructor(
    formBuilder: FormBuilder,
    private auth: AuthService,
    private router: Router
  ) {
    this.form = formBuilder.group({
      userName: ['', Validators.required],
      password: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    if (this.auth.isLoggedIn()) {
      this.router.navigate(['/dashboard'], { replaceUrl: true });
    }
  }

  signIn(): void {
    if (this.form.invalid || this.loading) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    this.auth.login({
      userName: this.form.controls.userName.value,
      password: this.form.controls.password.value
    }).subscribe(
      () => this.router.navigate(['/dashboard'], { replaceUrl: true }),
      () => {
        this.errorMessage = 'Invalid username or password';
        this.loading = false;
      }
    );
  }
}
