"use strict";
import { Package, JSONService, Service, logger } from "qcobjects";

type Project = {
  id: string;
  description: string;
  name: string;
  html_url: string;
  owner: { avatar_url: string },
  forks_count:number,
  stargazers_count:number,
  watchers_count:number,
  size:number
}

type StandardResponse = { 
  request: XMLHttpRequest;
  service: Service; 
};

type GitHubTagServiceResponse = {
  total_count:number;
  incomplete_results: boolean;
  items:Array<Project>
};
type ItemProject = {
  id:string;
  description:string;
  title:string;
  url:string;
  image?:string;
};
type ItemsProject = Array<ItemProject>;

export class GitHubService extends JSONService {
  /**
   * Name of the service
   * @date 18/04/2023 - 22:30:07
   *
   * @type {string}
   */
  name = "myservice";

  /**
   * It specifies if the service has a external url. If true, you can pass absolute urls in url property
   * @date 18/04/2023 - 22:30:37
   *
   * @type {boolean}
   */
  external = true;

  /**
   * If it is true, the service call will be cached
   * @date 18/04/2023 - 22:31:41
   *
   * @type {boolean}
   */
  cached = false;

  /**
   * It can be GET, POST, PUT
   * @date 18/04/2023 - 22:32:29
   *
   * @type {string}
   */
  method = "GET";

  /**
   * You can add special headers using this property
   * @date 18/04/2023 - 22:33:20
   *
   * @type {{ "Content-Type": string; }}
   */
  headers = { "Content-Type": "application/json", "charset": "utf-8" };

  /**
   * URL for the service call
   * @date 18/04/2023 - 22:34:09
   *
   * @type {string}
   */
  url = "https://api.github.com/orgs/QuickCorp/repos";

  /**
   * This is used internally for XHR requests. Default value is false.
   * @date 18/04/2023 - 22:34:29
   *
   * @type {boolean}
   */
  withCredentials = false;

  constructor() {
    super();
    delete this.headers.charset;
  }

  /**
   * It is called once the service call is done
   * @param param0 this param has two properties, one is the native request call (XHR or Fetch object). The second property is the service object.
   * @returns Promise
   */
  done({ request, service }: StandardResponse) {

    const result:ItemsProject = (JSON.parse(service.template as string) as Array<Project>)
    .reverse().map(function (project: Project) {
      return {
        id: project.id,
        description: project.description,
        title: project.name,
        url: project.html_url,
        repo_stargazers_count: project.stargazers_count,
        repo_watchers_count: project.watchers_count
      };
    });

    service.template = JSON.stringify({
      result
    });
    return super.done({ request, service });
  }
}

export class GitHubTagService extends JSONService {
  name = "myservice";
  external = true;
  cached = false;
  method = "GET";
  headers = { "Content-Type": "application/json", "charset": "utf-8" };
  url = "https://api.github.com/search/repositories?q=qcobjects";
  withCredentials = false;

  constructor() {
    super();
    delete this.headers.charset;
  }

  done({ request, service }: StandardResponse) {
    logger.debug(String(request));
    const result:ItemsProject = (JSON.parse(service.template as string) as GitHubTagServiceResponse)
      .items.map(function (project: Project) {
      return {
        id: project.id,
        description: project.description,
        title: project.name,
        url: project.html_url,
        repo_stargazers_count: project.stargazers_count,
        repo_watchers_count: project.watchers_count
      };
    });

    service.template = JSON.stringify({
      result
    });
    return super.done({ request, service });
  }
}

export class QCObjectsVersionService extends Service {
  name = "qcobjects_version_service";
  external = true;
  cached = false;
  method = "GET";
  headers = { "Content-Type": "application/json", "charset": "utf-8" };
  url = "https://api.github.com/repos/QuickCorp/QCObjects/tags";
  withCredentials = false;

  constructor() {
    super();
    delete this.headers.charset;
  }

  done({ service }: StandardResponse) {
    const latest = JSON.parse(service.template as string)[0];
    service.template = {
      version: latest.name
    };
  }
}

export class QCObjectsStarsForksService extends Service {
  name = "qcobjects_stars_forks_service";
  external = true;
  cached = false;
  method = "GET";
  headers = { "Content-Type": "application/json", "charset": "utf-8" };
  url = "https://api.github.com/repos/QuickCorp/QCObjects";
  withCredentials = false;

  constructor() {
    super();
    delete this.headers.charset;
  }

  done({ service }: StandardResponse) {
    const repo:Project = (JSON.parse(service.template as string) as Project);
    service.template = {
      forks: repo.forks_count,
      stars: repo.stargazers_count,
      watchers: repo.watchers_count,
      size: Math.round(repo.size / 1000)
    };
  }
}

Package("com.qcobjects.services.github", [
  GitHubService,
  GitHubTagService,
  QCObjectsVersionService,
  QCObjectsStarsForksService
]);
