FROM eclipse-temurin:21-jdk AS build
WORKDIR /app
COPY gradlew settings.gradle build.gradle ./
COPY gradle gradle
RUN chmod +x gradlew && ./gradlew --no-daemon dependencies > /dev/null 2>&1 || true
COPY src src
RUN ./gradlew --no-daemon bootJar -x test

FROM eclipse-temurin:21-jre
WORKDIR /app
# 관리자(root) 권한 대신 일반 사용자로 실행한다. 업로드 폴더도 이 사용자가 쓴다
RUN groupadd --system app && useradd --system --gid app --no-create-home app \
    && mkdir -p /data/uploads && chown -R app:app /data
COPY --from=build /app/build/libs/*.jar app.jar
USER app
ENV JAVA_TOOL_OPTIONS="-Xmx300m -Xss512k -XX:+UseSerialGC -XX:TieredStopAtLevel=1"
EXPOSE 8080
ENTRYPOINT ["java","-jar","app.jar"]
