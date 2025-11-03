import { Component, AfterViewInit } from '@angular/core';

declare let paypal: any;

@Component({
  selector: 'app-paypal-button',
  templateUrl: './paypal-button.component.html',
  styleUrls: ['./paypal-button.component.css']
})
export class PaypalButtonComponent implements AfterViewInit {

  ngAfterViewInit(): void {
    paypal.Buttons({
      // Set up the transaction details
      createOrder: (data: any, actions: any) => {
        return actions.order.create({
          purchase_units: [{
            amount: {
              value: '10.00' // Change this to the actual amount
            }
          }]
        });
      },
      // Finalize the transaction after payer approval
      onApprove: (data: any, actions: any) => {
        return actions.order.capture().then((details: any) => {
          console.log('Transaction completed by ' + details.payer.name.given_name);
          // Handle post-transaction operations here (e.g., updating order status, notifying your backend, etc.)
        });
      },
      onError: (err: any) => {
        console.error('PayPal error', err);
        // Handle errors appropriately in your application
      }
    }).render('#paypal-button-container');
  }
}