import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from './components/header/header.component';
import { CartService } from './services/cart.service';

@Component({
  imports: [RouterOutlet, HeaderComponent],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  constructor() {
    // Load the cart once at startup so the header badge is right after a reload.
    // If it fails, the badge stays at 0 until the next successful cart request.
    inject(CartService)
      .loadCart()
      .subscribe({ error: () => {} });
  }
}
