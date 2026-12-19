"use client";

import { useEffect, type ReactNode } from "react";
import { ToastContainer } from "react-toastify";
import { animationCreate } from "@/utils/utils";
import ScrollToTop from "@/components/common/ScrollToTop";
import ClientProviders from '@/components/ClientProviders';
import '../styles/index.scss';

if (typeof window !== "undefined") {
    require("bootstrap/dist/js/bootstrap");
}

const Wrapper = ({ children }: {children: ReactNode}) => {
    useEffect(() => {
        // animation
        const timer = setTimeout(() => {
            animationCreate();
        }, 100);

        return () => clearTimeout(timer);
    }, []);


    return (
        <div className='main-page-wrapper'>
            <ClientProviders>
                {children}
                <ScrollToTop />
                <ToastContainer position="top-center" />
            </ClientProviders>
        </div>
    );
}

export default Wrapper
