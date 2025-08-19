{ pkgs }: {
  deps = [
    pkgs.nodejs-18_x
    pkgs.npm-9_x
    pkgs.git
    pkgs.curl
    pkgs.wget
  ];

  env = {
    NODE_ENV = "production";
    NPM_CONFIG_PREFIX = "/home/runner/.npm-global";
    PATH = "/home/runner/.npm-global/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin";
  };
}