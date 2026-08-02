import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";

import { ChevronRightIcon } from "lucide-react";
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
    SidebarGroup,
    SidebarMenu,
    SidebarMenuAction,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarMenuSub,
    SidebarMenuSubButton,
    SidebarMenuSubItem,
} from "@/components/ui/sidebar";

export interface NavItem {
    title: string;
    to: string;
    icon: ReactNode;
    isActive?: boolean;
    items?: {
        title: string;
        to: string;
    }[];
}

export function NavMain({ items }: { items: NavItem[] }) {
    return (
        <SidebarGroup>
            <SidebarMenu>
                {items.map((item) => (
                    <Collapsible
                        key={item.title}
                        defaultOpen={item.isActive}
                        render={<SidebarMenuItem />}
                    >
                        <SidebarMenuButton
                            tooltip={item.title}
                            render={
                                item.to === "#" ? (
                                    <a href="#" />
                                ) : (
                                    <Link to={item.to as "/"} />
                                )
                            }
                        >
                            {item.icon}
                            <span>{item.title}</span>
                        </SidebarMenuButton>
                        {item.items?.length ? (
                            <>
                                <CollapsibleTrigger
                                    render={
                                        <SidebarMenuAction className="aria-expanded:rotate-90" />
                                    }
                                >
                                    <ChevronRightIcon />
                                    <span className="sr-only">Toggle</span>
                                </CollapsibleTrigger>
                                <CollapsibleContent>
                                    <SidebarMenuSub>
                                        {item.items?.map((subItem) => (
                                            <SidebarMenuSubItem
                                                key={subItem.title}
                                            >
                                                <SidebarMenuSubButton
                                                    render={
                                                        subItem.to === "#" ? (
                                                            <a href="#" />
                                                        ) : (
                                                            <Link
                                                                to={
                                                                    subItem.to as "/"
                                                                }
                                                            />
                                                        )
                                                    }
                                                >
                                                    <span>{subItem.title}</span>
                                                </SidebarMenuSubButton>
                                            </SidebarMenuSubItem>
                                        ))}
                                    </SidebarMenuSub>
                                </CollapsibleContent>
                            </>
                        ) : null}
                    </Collapsible>
                ))}
            </SidebarMenu>
        </SidebarGroup>
    );
}
