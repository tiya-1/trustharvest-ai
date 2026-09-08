import { useLocation, useNavigate } from "react-router-dom";

import "../styles/PaymentSuccess.css";

const PaymentSuccess = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const booking =
    location.state?.booking || null;

  const payment =
    location.state?.payment || null;

  return (
    <div className="payment-success-page">

      <div className="payment-success-card">

        <div className="payment-success-icon">
          ✓
        </div>

        <span className="payment-success-label">
          Payment Successful
        </span>

        <h1>
          Your booking is confirmed!
        </h1>

        <p>
          Your payment has been recorded and
          your rental request has been created.
        </p>

        {booking && (
          <div className="success-booking">

            <div>
              <span>
                Equipment
              </span>

              <strong>
                {booking.equipment?.name}
              </strong>
            </div>

            <div>
              <span>
                Rental Period
              </span>

              <strong>
                {new Date(
                  booking.startDate
                ).toLocaleDateString("en-IN")}
                {" → "}
                {new Date(
                  booking.endDate
                ).toLocaleDateString("en-IN")}
              </strong>
            </div>

            <div>
              <span>
                Amount Paid
              </span>

              <strong className="success-amount">
                ₹
                {Number(
                  booking.totalAmount
                ).toLocaleString("en-IN")}
              </strong>
            </div>

            {payment?.id && (
              <div>
                <span>
                  Payment ID
                </span>

                <strong>
                  {payment.id}
                </strong>
              </div>
            )}

          </div>
        )}

        <div className="success-actions">

          <button
            className="success-primary-btn"
            onClick={() =>
              navigate("/my-bookings")
            }
          >
            View My Bookings
          </button>

          <button
            className="success-secondary-btn"
            onClick={() =>
              navigate("/farmer-dashboard")
            }
          >
            Back to Dashboard
          </button>

        </div>

      </div>

    </div>
  );
};

export default PaymentSuccess;