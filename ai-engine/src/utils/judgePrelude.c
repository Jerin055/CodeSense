#include <stdio.h>

static void disable_buffering() {
    setvbuf(stdout, NULL, _IONBF, 0);
}
