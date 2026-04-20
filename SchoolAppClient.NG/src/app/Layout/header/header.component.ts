import { Component, HostListener, inject } from '@angular/core';
import { AuthService } from '../../Authentication/SecurityModels/auth.service';
import { AuthResponse } from '../../Authentication/SecurityModels/auth-response';
import { CommonServices } from '../../Services/common.service';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent {
  title = 'NG.ClientsSchoolAPI';
  private authService = inject(AuthService);
  user!: AuthResponse;
  login!: boolean;
  openDropdown: string | null = null;

  constructor(private sidebarService: CommonServices) { }

  toggleSidebar() {
    this.sidebarService.toggleSidebar();
  }

  toggleDropdown(name: string, event: Event) {
    event.stopPropagation();
    this.openDropdown = this.openDropdown === name ? null : name;
  }

  @HostListener('document:click')
  closeAllDropdowns() {
    this.openDropdown = null;
  }

  ngOnInit() {
    this.login = this.authService.isLoggedIn;
    this.user = this.authService.getCurrentAuthUser;
  }

  logout() {
    this.authService.logout();
  }

  refreshToken() {
    this.authService.refreshToken()?.subscribe(() => { });
  }
}
