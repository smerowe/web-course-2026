
import { Suspense } from "react";
import TransactionDetails from "./TransactionDetails";

export default function TransactionPage() {
    return (
        <Suspense fallback={<main>Загрузка...</main>}>
            <TransactionDetails />
        </Suspense>
    );
}
