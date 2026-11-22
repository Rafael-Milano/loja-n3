# Comandos da Parte 4
> Troque `n3-seunome` pelo seu namespace. Cole aqui, na ordem em que executou, e anexe as saídas no relatório.
> Dica: rode `kubectl config set-context --current --namespace=n3-seunome` para não precisar digitar `-n` sempre.

## 0. Pré-requisito: metrics-server (necessário para `top` e HPA)
```
kubectl apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml
kubectl patch deployment metrics-server -n kube-system --type=json -p "[{\"op\":\"add\",\"path\":\"/spec/template/spec/containers/0/args/-\",\"value\":\"--kubelet-insecure-tls\"}]"
kubectl top nodes
```

## 1. Escalar na mão
```
kubectl scale deployment api --replicas=4 -n n3-seunome
kubectl get pods -n n3-seunome
kubectl scale deployment api --replicas=2 -n n3-seunome
kubectl get pods -n n3-seunome
```

## 2. Atualizar sem derrubar (v2.0)
Edite `app/server.js` (`const VERSION = '2.0';`) e depois:
```
docker build -t loja-api:2.0 ./app
kubectl set image deployment/api api=loja-api:2.0 -n n3-seunome
kubectl rollout status deployment/api -n n3-seunome
kubectl rollout history deployment/api -n n3-seunome
```

## 3. Falha proposital e recuperação
```
kubectl set image deployment/api api=loja-api:9.9 -n n3-seunome
kubectl get pods -n n3-seunome
kubectl describe pod NOME-DO-POD-COM-ERRO -n n3-seunome
kubectl get events -n n3-seunome
kubectl rollout undo deployment/api -n n3-seunome
kubectl rollout status deployment/api -n n3-seunome
```

## 4. Limitar recursos
```
kubectl set resources deployment api --requests=cpu=100m,memory=128Mi --limits=cpu=300m,memory=256Mi -n n3-seunome
kubectl describe pod NOME-DO-POD -n n3-seunome
```

## 5. Autoscaling
```
kubectl autoscale deployment api --min=2 --max=6 --cpu-percent=50 -n n3-seunome
kubectl get hpa -w -n n3-seunome
```
Em OUTRO terminal, gere carga (2 geradores):
```
kubectl create deployment carga --image=busybox:1.36 --replicas=2 -n n3-seunome -- sh -c "while true; do wget -q -O- http://api:3000/carga; done"
```
Quando as réplicas subirem, pare a carga e observe descer (leva alguns minutos):
```
kubectl delete deployment carga -n n3-seunome
```

## 6. Nó
```
kubectl describe node
```
