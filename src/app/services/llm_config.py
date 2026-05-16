import yaml
import os


class LLMConfig:
    def __init__(self):
        config_path = os.path.join(os.path.dirname(__file__), '..', '..', '..', 'config', 'llm_api.yaml')
        with open(config_path, 'r', encoding='utf-8') as f:
            self.config = yaml.safe_load(f)

    @property
    def api_base(self):
        return self.config.get('api_base', 'https://api.openai.com/v1')

    @property
    def api_key(self):
        return self.config.get('api_key', '')

    @property
    def model(self):
        return self.config.get('model', 'gpt-3.5-turbo')

    @property
    def temperature(self):
        return self.config.get('temperature', 0.7)

    @property
    def max_tokens(self):
        return self.config.get('max_tokens', 2000)

    def update_config(self, **kwargs):
        for key, value in kwargs.items():
            if key in self.config:
                self.config[key] = value
        config_path = os.path.join(os.path.dirname(__file__), '..', '..', '..', 'config', 'llm_api.yaml')
        with open(config_path, 'w', encoding='utf-8') as f:
            yaml.dump(self.config, f, default_flow_style=False)


llm_config = LLMConfig()
