import { loadStripe } from '@stripe/stripe-js';
import type { CartItem, CheckoutFormValues } from '@/types/domain';
import { activityLogger } from './activityLogger';
import { orderService } from './orderService';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || '');

export const stripeService = {
  async handleCheckout(items: CartItem[], checkoutForm: CheckoutFormValues) {
    return activityLogger.trackPostOperation(
      {
        category: 'checkout',
        actionName: 'redirect_to_stripe_checkout',
        resource: 'stripe-js',
        path: '/checkout',
        customerEmail: checkoutForm.email,
        customerName: checkoutForm.fullName,
        metadata: {
          itemCount: items.length,
        },
      },
      async () => {
        const stripe = await stripePromise;

        if (!stripe) {
          throw new Error('Stripe não carregado.');
        }

        const session = await orderService.createCheckoutSession(items, checkoutForm);

        const result = await stripe.redirectToCheckout({
          sessionId: session.checkoutSessionId,
        });

        if (result.error) {
          throw result.error;
        }

        return session;
      },
    );
  },
};
