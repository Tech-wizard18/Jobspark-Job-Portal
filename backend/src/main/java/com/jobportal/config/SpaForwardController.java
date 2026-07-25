package com.jobportal.config;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.RequestMapping;

/**
 * Forwards known React Router paths to index.html so client-side routing
 * still works on a hard refresh or direct link. API calls (/api/**) and
 * static assets are untouched since they aren't listed here.
 */
@Controller
public class SpaForwardController {

    @RequestMapping({
        "/", "/login", "/register",
        "/jobs", "/jobs/**",
        "/seeker", "/seeker/**",
        "/employer", "/employer/**",
        "/admin", "/admin/**"
    })
    public String forward() {
        return "forward:/index.html";
    }
}