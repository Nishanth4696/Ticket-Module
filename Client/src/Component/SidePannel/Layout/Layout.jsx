import React from "react";
import Sidebar from "../Sidebar/Sidebar";
import { SLayout, SMain } from "./styles";

const Layout = ({ children }) => {
    return (
        <SLayout>
            <Sidebar disable={false} />
            <SMain>{children}</SMain>
        </SLayout>
    );
};

export default Layout;
