import React from "react";
import AuthChecker from "@/components/AuthChecker";
import ClientFeedbackPage from "@/screens/ClientFeedbackPage";

export default function Feedback() {
    return (
        <AuthChecker isUser={true}>
            <ClientFeedbackPage />
        </AuthChecker>
    );
}
