import { Component, inject, signal } from '@angular/core';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonFooter,
  IonHeader,
  IonModal,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';

type Operacion = 'suma' | 'resta' | 'multiplicacion' | 'division' | 'potencia';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [IonButton, IonButtons, IonContent, IonFooter, IonHeader, IonModal, IonTitle, IonToolbar],
})
export class HomePage {
  readonly pantalla = signal('0');
  readonly primerNumero = signal<number | null>(null);
  readonly segundoNumero = signal<number | null>(null);
  readonly operacion = signal<Operacion | null>(null);

  private readonly toastCtrl = inject(ToastController);
  private reiniciarPantalla = signal(false);

  agregarNumero(digito: string): void {
    if (this.reiniciarPantalla()) {
      this.pantalla.set(digito === '.' ? '0.' : digito);
      this.reiniciarPantalla.set(false);
      return;
    }

    const actual = this.pantalla();
    if (actual === 'Error') {
      this.pantalla.set(digito === '.' ? '0.' : digito);
      return;
    }

    if (digito === '.') {
      if (!actual.includes('.')) this.pantalla.set(`${actual}.`);
      return;
    }

    this.pantalla.set(actual === '0' ? digito : `${actual}${digito}`);
  }

  seleccionarOperacion(operacion: Operacion): void {
    if (this.pantalla() === 'Error') return;

    if (this.operacion() !== null && !this.reiniciarPantalla()) {
      this.calcular();
    }

    if (this.primerNumero() === null || this.operacion() === null) {
      this.primerNumero.set(Number(this.pantalla()));
    }

    this.operacion.set(operacion);
    this.segundoNumero.set(null);
    this.reiniciarPantalla.set(true);
  }

  calcular(): void {
    const operacion = this.operacion();
    const primero = this.primerNumero();
    const segundo = Number(this.pantalla());

    if (operacion === null || primero === null) {
      void this.mostrarToast('Selecciona una operación antes de calcular', 'warning');
      return;
    }

    this.segundoNumero.set(segundo);

    if (operacion === 'division' && segundo === 0) {
      void this.mostrarToast('No se puede dividir para cero', 'danger');
      this.limpiarOperacion();
      this.pantalla.set('0');
      return;
    }

    let resultado: number;
    switch (operacion) {
      case 'suma':
        resultado = primero + segundo;
        break;
      case 'resta':
        resultado = primero - segundo;
        break;
      case 'multiplicacion':
        resultado = primero * segundo;
        break;
      case 'division':
        resultado = primero / segundo;
        break;
      case 'potencia':
        resultado = Math.pow(primero, segundo);
        break;
    }

    if (!Number.isFinite(resultado)) {
      void this.mostrarToast('El resultado no es un número válido', 'danger');
      this.pantalla.set('Error');
      this.limpiarOperacion();
      this.reiniciarPantalla.set(true);
      return;
    }

    this.pantalla.set(this.formatearResultado(resultado));
    this.limpiarOperacion();
    this.reiniciarPantalla.set(true);
  }

  raizCuadrada(): void {
    const numero = Number(this.pantalla());
    if (!Number.isFinite(numero)) {
      void this.mostrarToast('Ingresa un número válido', 'warning');
      return;
    }
    if (numero < 0) {
      void this.mostrarToast('No se puede calcular la raíz de un número negativo', 'danger');
      return;
    }

    this.pantalla.set(this.formatearResultado(Math.sqrt(numero)));
    this.limpiarOperacion();
    this.reiniciarPantalla.set(true);
  }

  limpiar(): void {
    this.pantalla.set('0');
    this.limpiarOperacion();
    this.reiniciarPantalla.set(false);
    void this.mostrarToast('Datos borrados correctamente');
  }

  borrarDigito(): void {
    const actual = this.pantalla();
    if (this.reiniciarPantalla() && this.operacion() !== null) {
      this.pantalla.set('0');
      this.segundoNumero.set(null);
      this.reiniciarPantalla.set(false);
      return;
    }

    if (actual === 'Error') {
      this.pantalla.set('0');
      this.reiniciarPantalla.set(false);
      return;
    }

    const restante = actual.slice(0, -1);
    this.pantalla.set(restante === '' || restante === '-' ? '0' : restante);
    this.reiniciarPantalla.set(false);
  }

  simboloOperacion(): string {
    switch (this.operacion()) {
      case 'suma':
        return '+';
      case 'resta':
        return '−';
      case 'multiplicacion':
        return '×';
      case 'division':
        return '÷';
      case 'potencia':
        return 'xʸ';
      default:
        return 'LISTO PARA CALCULAR';
    }
  }

  async mostrarToast(mensaje: string, color = 'success'): Promise<void> {
    const toast = await this.toastCtrl.create({
      message: mensaje,
      duration: 2000,
      position: 'bottom',
      color,
    });

    await toast.present();
  }

  private limpiarOperacion(): void {
    this.primerNumero.set(null);
    this.segundoNumero.set(null);
    this.operacion.set(null);
  }

  private formatearResultado(resultado: number): string {
    return resultado === 0 ? '0' : Number.parseFloat(resultado.toPrecision(12)).toString();
  }
}
