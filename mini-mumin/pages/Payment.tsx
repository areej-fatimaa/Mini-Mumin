import PaymentCard from "@/components/payment/paymentCards";
import PaymentModal from "@/components/payment/paymentModal";
import ReactModal from "react-modal";
import { useState } from "react";
import { stripePromise } from "@/lib/stripe";

const Payment = () => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [, setSelectedPlan] = useState("");

    const handlePay = async (plan: string) => {
  if (plan === "Premium Plan") {
    const res = await fetch("/api/checkout", { method: "POST" });
    const { id } = await res.json();
    const stripe = await stripePromise;
    await stripe?.redirectToCheckout({ sessionId: id });
  } else {
    setSelectedPlan(plan);
    setIsModalOpen(true);
  }
};


    const closeModal = () => {
        setIsModalOpen(false);
        setSelectedPlan("");
    };

    return (
        <div className="flex flex-col items-center justify-center h-screen">
            <h1 className="text-2xl font-bold mb-6">Choose Your Plan</h1>
            <div className="flex gap-5">
            <PaymentCard
                title="Free Plan"
                description="Access to basic version of all features"
                price="$0"
                isCurrentPlan={true}
                onPay={() => handlePay("Free Plan")}
            />
            <PaymentCard
                title="Premium Plan"
                description="Access to all advanced features (5+ child, advanced chatbot, better Quran Listener)"
                price="$10/month"
                isCurrentPlan={false}
                onPay={() => handlePay("Premium Plan")}
            />
            </div>

            <ReactModal
            isOpen={isModalOpen}
            onRequestClose={closeModal}
            ariaHideApp={false}
            >
            <PaymentModal />
            </ReactModal>
        </div>
    );
};

export default Payment;