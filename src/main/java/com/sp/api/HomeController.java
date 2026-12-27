package com.sp.api;

import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HomeController {
    @GetMapping(value = "/", produces = MediaType.TEXT_HTML_VALUE)
    public String home() {
        return "<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Company Employee API</title>"
                + "<style>body{font:16px system-ui,sans-serif;max-width:720px;margin:12vh auto;padding:24px;color:#252738;background:#f5f6f8}main{background:#fff;padding:32px;border:1px solid #e5e6ed;border-radius:14px}h1{margin-top:0}a{display:inline-block;margin:8px 8px 0 0;padding:11px 16px;border-radius:8px;background:#5b50d8;color:#fff;text-decoration:none}a.secondary{background:#eeecff;color:#5148bf}small{color:#777}</style></head><body><main>"
                + "<h1>Company Employee API</h1><p>The backend is running.</p>"
                + "<a href=\"http://localhost:5173\">Open React UI</a>"
                + "<a class=\"secondary\" href=\"/api/employees\">View employees API</a>"
                + "<a class=\"secondary\" href=\"/api/departments\">View departments API</a>"
                + "<p><small>Start the frontend with <code>npm run dev</code> from the frontend directory.</small></p>"
                + "</main></body></html>";
    }
}
