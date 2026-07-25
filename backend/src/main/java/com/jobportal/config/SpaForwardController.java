package com.jobportal.config;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.RequestMapping;

@Controller
public class SpaForwardController {

    @RequestMapping(value = "/{path:^(?!api|static)[^\\.]*}")
    public String forwardRoot() {
        return "forward:/index.html";
    }

    @RequestMapping(value = "/**/{path:^(?!api|static)[^\\.]*}")
    public String forwardNested() {
        return "forward:/index.html";
    }
}