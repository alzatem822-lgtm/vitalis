import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  template: `
    <section class="section tinted">
      <div class="container centered">
        <p class="eyebrow">404</p>
        <h1>Page not found</h1>
        <p class="lead">The page you’re looking for may have moved.</p>
        <a class="button" routerLink="/home">Back to home</a>
      </div>
    </section>
  `,
})
export class NotFound {}
