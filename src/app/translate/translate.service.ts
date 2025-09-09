import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

@Injectable({
  providedIn: 'root'
})
export class TranslateConfigService {
  constructor(private translate: TranslateService) {
    this.translate.addLangs(['en', 'pt-br']);
    this.translate.setDefaultLang('en');

    const browserLang = this.translate.getBrowserLang();
    if (browserLang && browserLang.match(/en|pt-br/)) {
      this.translate.use(browserLang);
    } else {
      this.translate.use('en');
    }
  }

  switchLanguage(language: string) {
    this.translate.use(language);
  }
}
