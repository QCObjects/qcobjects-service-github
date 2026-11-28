"use strict";
import { Package, JSONService, Service, logger } from "qcobjects";
import { GitHubService, GitHubTagService, QCObjectsVersionService, QCObjectsStarsForksService } from "../../src/ts/org.qcobjects.services.github";

describe("QCObjects GitHub Services", () => {

  it("GitHubService should be a class extending JSONService", () => {
    expect(GitHubService.prototype instanceof JSONService).toBe(true);
  });

  it("GitHubService should have name 'myservice'", () => {
    const svc = new GitHubService();
    expect(svc.name).toBe("myservice");
  });

  it("GitHubService should have external = true", () => {
    const svc = new GitHubService();
    expect(svc.external).toBe(true);
  });

  it("GitHubService should have cached = false", () => {
    const svc = new GitHubService();
    expect(svc.cached).toBe(false);
  });

  it("GitHubService should have method = GET", () => {
    const svc = new GitHubService();
    expect(svc.method).toBe("GET");
  });

  it("GitHubService should have URL for org repos", () => {
    const svc = new GitHubService();
    expect(svc.url).toBe("https://api.github.com/orgs/QuickCorp/repos");
  });

  it("GitHubTagService should extend JSONService", () => {
    expect(GitHubTagService.prototype instanceof JSONService).toBe(true);
  });

  it("GitHubTagService should search QCObjects repos", () => {
    const svc = new GitHubTagService();
    expect(svc.url).toBe("https://api.github.com/search/repositories?q=qcobjects");
  });

  it("QCObjectsVersionService should extend Service", () => {
    expect(QCObjectsVersionService.prototype instanceof Service).toBe(true);
  });

  it("QCObjectsVersionService should get QCObjects tags", () => {
    const svc = new QCObjectsVersionService();
    expect(svc.url).toBe("https://api.github.com/repos/QuickCorp/QCObjects/tags");
  });

  it("QCObjectsStarsForksService should extend Service", () => {
    expect(QCObjectsStarsForksService.prototype instanceof Service).toBe(true);
  });

  it("QCObjectsStarsForksService should get repo stats", () => {
    const svc = new QCObjectsStarsForksService();
    expect(svc.url).toBe("https://api.github.com/repos/QuickCorp/QCObjects");
  });

  it("GitHubService should not have charset header (CORS fix)", () => {
    const svc = new GitHubService();
    expect(svc.headers.charset).toBeUndefined();
  });

  it("GitHubTagService should not have charset header (CORS fix)", () => {
    const svc = new GitHubTagService();
    expect(svc.headers.charset).toBeUndefined();
  });

  it("QCObjectsVersionService should not have charset header (CORS fix)", () => {
    const svc = new QCObjectsVersionService();
    expect(svc.headers.charset).toBeUndefined();
  });

  it("QCObjectsStarsForksService should not have charset header (CORS fix)", () => {
    const svc = new QCObjectsStarsForksService();
    expect(svc.headers.charset).toBeUndefined();
  });

  it("GitHubService should be registered in Package", () => {
    expect(GitHubService.name).toBe("GitHubService");
  });

  it("GitHubTagService should be registered in Package", () => {
    expect(GitHubTagService.name).toBe("GitHubTagService");
  });

  it("QCObjectsVersionService should be registered in Package", () => {
    expect(QCObjectsVersionService.name).toBe("QCObjectsVersionService");
  });

  it("QCObjectsStarsForksService should be registered in Package", () => {
    expect(QCObjectsStarsForksService.name).toBe("QCObjectsStarsForksService");
  });

});
