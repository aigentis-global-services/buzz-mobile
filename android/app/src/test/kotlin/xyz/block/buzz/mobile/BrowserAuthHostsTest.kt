package xyz.block.buzz.mobile

import kotlin.test.Test
import kotlin.test.assertFalse
import kotlin.test.assertTrue

class BrowserAuthHostsTest {
    private val login = "/api/goose/v1/auth/login"

    @Test fun productionAllowsOnlyTheProductionBuilderlabHost() {
        assertTrue(BrowserAuthHosts.allowsLogin("https://builderlab.colmenis.com$login", false))
        assertTrue(BrowserAuthHosts.allowsLogin("https://builderlab.colmenis.com$login?type=cli", false))
        assertTrue(BrowserAuthHosts.allowsLogin("https://BUILDERLAB.colmenis.com$login", false))
        assertFalse(BrowserAuthHosts.allowsLogin("https://builderlab.dev.colmenis.com$login", false))
        assertFalse(BrowserAuthHosts.allowsLogin("https://builderlab.colmenis.localhost$login", false))
    }

    @Test fun nonProductionAddsDevAndLocalHosts() {
        assertTrue(BrowserAuthHosts.allowsLogin("https://builderlab.colmenis.com$login", true))
        assertTrue(BrowserAuthHosts.allowsLogin("https://builderlab.dev.colmenis.com$login", true))
        assertTrue(BrowserAuthHosts.allowsLogin("https://builderlab.colmenis.localhost$login", true))
    }

    @Test fun refusesEverythingElseInBothModes() {
        val refused = listOf(
            "http://builderlab.colmenis.com$login",
            "https://colmenis.com$login",
            "https://sso.colmenis.com$login",
            "https://evilbuilderlab.colmenis.com$login",
            "https://builderlab.colmenis.com.example.com$login",
            "https://a.builderlab.colmenis.com$login",
            "https://builderlab.colmenis.com/api/goose/v1/auth/me",
            "https://builderlab.colmenis.com/auth/native",
            "https://builderlab.colmenis.com$login/",
            "https://builderlab.colmenis.com:8443$login",
            "https://user@builderlab.colmenis.com$login",
            "https://user:pw@builderlab.colmenis.com$login",
            "https://builderlab.colmenis.com$login#fragment",
            "https://attacker.example/api/goose/v1/auth/login",
            "https://app.builderlab.xyz/auth/native",
            "https://builderlab.colmenis.com@attacker.example$login",
            "com.colmenis.buzz.mobile:/auth/callback",
            "not a url",
            "",
        )
        for (url in refused) {
            assertFalse(BrowserAuthHosts.allowsLogin(url, false), url)
            assertFalse(BrowserAuthHosts.allowsLogin(url, true), url)
        }
    }
}
