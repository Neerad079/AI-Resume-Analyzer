package com.hireiq.config;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class DatabaseUrlTest {

    @Test
    void convertsNeonUrl() {
        DatabaseUrl db = DatabaseUrl.parse(
                "postgresql://owner:p%40ss:word@ep-x-pooler.c-5.ap-southeast-1.aws.neon.tech/neondb?channel_binding=require&sslmode=require");

        assertEquals("jdbc:postgresql://ep-x-pooler.c-5.ap-southeast-1.aws.neon.tech:5432/neondb?sslmode=require", db.jdbcUrl());
        assertEquals("owner", db.username());
        assertEquals("p@ss:word", db.password());
    }

    @Test
    void convertsMysqlUrl() {
        DatabaseUrl db = DatabaseUrl.parse("mysql://root:secret@mysql.railway.internal:3307/railway");

        assertTrue(db.jdbcUrl().startsWith("jdbc:mysql://mysql.railway.internal:3307/railway?"));
        assertEquals("root", db.username());
        assertEquals("secret", db.password());
    }

    @Test
    void ignoresOtherUrls() {
        assertFalse(DatabaseUrl.isSupported(null));
        assertFalse(DatabaseUrl.isSupported("jdbc:postgresql://localhost/db"));
        assertTrue(DatabaseUrl.isSupported("postgres://u:p@h/db"));
    }
}
